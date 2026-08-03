from datetime import datetime, timedelta
from io import BytesIO
import re
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from jose import jwt
from google import genai
from passlib.context import CryptContext
from reportlab.pdfgen import canvas
from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload
from .config import settings
from .database import Base, engine, get_db
from .models import Customer, Invoice, InvoiceItem, Product, User
from .schemas import AssistantIn, CustomerIn, CustomerOut, InvoiceIn, InvoiceOut, LoginIn, ProductIn, ProductOut

app = FastAPI(title="DukaanSathi API", version="0.1.0")
app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins.split(","), allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def build_gemini_reply(message: str, db: Session) -> str:
    client = genai.Client(api_key=settings.gemini_api_key)
    products = db.scalars(select(Product).order_by(Product.name)).all()
    customers = db.scalars(select(Customer).order_by(Customer.name)).all()
    dashboard_data = dashboard(db)
    prompt = (
        "You are DukaanSathi, an assistant for a small retail shop in India. "
        "Keep replies concise, practical, and friendly. "
        "Use rupee amounts when relevant. "
        f"Today's sales: {dashboard_data['today_sales']}. "
        f"Invoices created today: {dashboard_data['invoices_created']}. "
        f"Products in stock: {dashboard_data['products_in_stock']}. "
        f"Low stock items: {dashboard_data['low_stock_items']}. "
        f"Products: {', '.join(f'{product.name} ({product.stock_quantity} {product.unit}, ₹{product.price})' for product in products)}. "
        f"Customers: {', '.join(customer.name for customer in customers)}. "
        f"User message: {message}"
    )
    for model_name in ("gemini-2.0-flash", "gemini-1.5-flash-latest", "gemini-1.5-flash"):
        try:
            response = client.models.generate_content(model=model_name, contents=prompt)
            text = getattr(response, "text", None)
            if text:
                return text.strip()
            try:
                return response.candidates[0].content.parts[0].text.strip()
            except Exception:
                continue
        except Exception:
            continue
    return "I’m having trouble generating a reply right now. Please try again."


@app.on_event("startup")
def startup() -> None:
    Base.metadata.create_all(bind=engine)
    with next(get_db()) as db:
        if not db.scalar(select(User).limit(1)):
            db.add(User(email="owner@dukaansathi.in", name="Priya Sharma", password_hash=pwd_context.hash("welcome123")))
            db.add_all([Product(name="Basmati Rice", unit="5 kg bag", price=800, stock_quantity=18, reorder_level=8), Product(name="Fortune Sunflower Oil", unit="1 litre", price=145, stock_quantity=7, reorder_level=10), Product(name="Tata Salt", unit="1 kg pack", price=28, stock_quantity=24, reorder_level=8)])
            db.add_all([Customer(name="Ramesh Kumar", phone="9876543210"), Customer(name="Meena Stores", phone="9988776655")])
            db.commit()


@app.get("/health")
def health() -> dict[str, str]: return {"status": "ok"}

@app.post("/api/auth/login")
def login(payload: LoginIn, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == payload.email))
    if not user or not pwd_context.verify(payload.password, user.password_hash): raise HTTPException(401, "Invalid email or password")
    token = jwt.encode({"sub": str(user.id), "exp": datetime.utcnow() + timedelta(hours=12)}, settings.jwt_secret, algorithm="HS256")
    return {"access_token": token, "user": {"name": user.name, "email": user.email}}

@app.get("/api/products", response_model=list[ProductOut])
def list_products(db: Session = Depends(get_db)): return db.scalars(select(Product).order_by(Product.name)).all()
@app.post("/api/products", response_model=ProductOut, status_code=201)
def create_product(payload: ProductIn, db: Session = Depends(get_db)):
    product = Product(**payload.model_dump()); db.add(product); db.commit(); db.refresh(product); return product
@app.put("/api/products/{product_id}", response_model=ProductOut)
def update_product(product_id: int, payload: ProductIn, db: Session = Depends(get_db)):
    product = db.get(Product, product_id)
    if not product: raise HTTPException(404, "Product not found")
    for field, value in payload.model_dump().items(): setattr(product, field, value)
    db.commit(); db.refresh(product); return product
@app.delete("/api/products/{product_id}", status_code=204)
def delete_product(product_id: int, db: Session = Depends(get_db)):
    product = db.get(Product, product_id)
    if not product: raise HTTPException(404, "Product not found")
    db.delete(product); db.commit()

@app.get("/api/customers", response_model=list[CustomerOut])
def list_customers(db: Session = Depends(get_db)): return db.scalars(select(Customer).order_by(Customer.name)).all()
@app.post("/api/customers", response_model=CustomerOut, status_code=201)
def create_customer(payload: CustomerIn, db: Session = Depends(get_db)):
    customer = Customer(**payload.model_dump()); db.add(customer); db.commit(); db.refresh(customer); return customer

@app.get("/api/invoices", response_model=list[InvoiceOut])
def list_invoices(db: Session = Depends(get_db)): return db.scalars(select(Invoice).order_by(Invoice.created_at.desc())).all()
@app.post("/api/invoices", response_model=InvoiceOut, status_code=201)
def create_invoice(payload: InvoiceIn, db: Session = Depends(get_db)):
    if not db.get(Customer, payload.customer_id): raise HTTPException(404, "Customer not found")
    products = {line.product_id: db.get(Product, line.product_id) for line in payload.items}
    if any(not item for item in products.values()): raise HTTPException(404, "A selected product was not found")
    for line in payload.items:
        if products[line.product_id].stock_quantity < line.quantity: raise HTTPException(400, f"Insufficient stock for {products[line.product_id].name}")
    number = f"INV-{1000 + (db.scalar(select(func.count(Invoice.id))) or 0) + 1}"
    total = sum(products[line.product_id].price * line.quantity for line in payload.items)
    invoice = Invoice(number=number, customer_id=payload.customer_id, total_amount=total)
    db.add(invoice); db.flush()
    for line in payload.items:
        product = products[line.product_id]; product.stock_quantity -= line.quantity
        db.add(InvoiceItem(invoice_id=invoice.id, product_id=product.id, quantity=line.quantity, price=product.price))
    db.commit(); db.refresh(invoice); return invoice

@app.get("/api/invoices/{invoice_id}/pdf")
def invoice_pdf(invoice_id: int, db: Session = Depends(get_db)):
    invoice = db.scalar(select(Invoice).options(joinedload(Invoice.items).joinedload(InvoiceItem.product), joinedload(Invoice.customer)).where(Invoice.id == invoice_id))
    if not invoice: raise HTTPException(404, "Invoice not found")
    out = BytesIO(); pdf = canvas.Canvas(out); pdf.setTitle(invoice.number); pdf.setFont("Helvetica-Bold", 20); pdf.drawString(60, 790, "DukaanSathi"); pdf.setFont("Helvetica", 11); pdf.drawString(60, 765, f"Invoice {invoice.number}  |  {invoice.created_at:%d %b %Y}"); pdf.drawString(60, 742, f"Customer: {invoice.customer.name}")
    y = 700
    for item in invoice.items: pdf.drawString(60, y, f"{item.product.name} × {item.quantity}"); pdf.drawRightString(530, y, f"Rs. {item.price * item.quantity:,.2f}"); y -= 24
    pdf.setFont("Helvetica-Bold", 13); pdf.drawRightString(530, y - 15, f"Total: Rs. {invoice.total_amount:,.2f}"); pdf.save(); out.seek(0)
    return StreamingResponse(out, media_type="application/pdf", headers={"Content-Disposition": f'attachment; filename="{invoice.number}.pdf"'})

@app.get("/api/dashboard")
def dashboard(db: Session = Depends(get_db)):
    today = datetime.utcnow().date()
    invoices = db.scalars(select(Invoice).where(func.date(Invoice.created_at) == today)).all()
    return {"today_sales": sum(i.total_amount for i in invoices), "invoices_created": len(invoices), "products_in_stock": db.scalar(select(func.count(Product.id))) or 0, "low_stock_items": db.scalar(select(func.count(Product.id)).where(Product.stock_quantity <= Product.reorder_level)) or 0}

@app.post("/api/assistant")
def assistant(payload: AssistantIn, db: Session = Depends(get_db)):
    text = payload.message.lower()
    if settings.gemini_api_key:
        try:
            reply = build_gemini_reply(payload.message, db)
            return {"intent": "gemini", "reply": reply}
        except Exception:
            pass
    if "sales" in text or "today" in text:
        data = dashboard(db); return {"intent": "sales", "reply": f"Today's sales are ₹{data['today_sales']:,.0f} across {data['invoices_created']} invoices."}
    match = re.search(r"(?:stock|how many).*?(rice|oil|salt)", text)
    if match:
        product = db.scalar(select(Product).where(Product.name.ilike(f"%{match.group(1)}%")))
        if product: return {"intent": "stock", "reply": f"You have {product.stock_quantity} {product.unit}s of {product.name} in stock."}
    return {"intent": "general", "reply": "I can create invoices, check product stock, find customers, and show today's sales."}
