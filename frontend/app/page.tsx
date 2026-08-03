"use client";

import { FormEvent, useEffect, useState } from "react";

type View = "overview" | "assistant" | "invoices" | "products" | "customers";

const products = [
  { name: "Basmati Rice", unit: "5 kg bag", price: 800, stock: 18, threshold: 8, tone: "rice" },
  { name: "Fortune Sunflower Oil", unit: "1 litre", price: 145, stock: 7, threshold: 10, tone: "oil" },
  { name: "Tata Salt", unit: "1 kg pack", price: 28, stock: 24, threshold: 8, tone: "salt" },
  { name: "Aashirvaad Atta", unit: "5 kg bag", price: 285, stock: 12, threshold: 6, tone: "atta" },
  { name: "Toor Dal", unit: "1 kg pack", price: 165, stock: 5, threshold: 8, tone: "dal" }
];

const invoices = [
  { id: "INV-1048", customer: "Ramesh Kumar", date: "Today, 10:42 AM", amount: 1600, status: "Paid" },
  { id: "INV-1047", customer: "Meena Stores", date: "Today, 9:18 AM", amount: 870, status: "Paid" },
  { id: "INV-1046", customer: "Sunil Verma", date: "Yesterday, 6:05 PM", amount: 2540, status: "Paid" },
  { id: "INV-1045", customer: "Anjali Shah", date: "Yesterday, 4:22 PM", amount: 465, status: "Due" }
];

function Icon({ name, size = 19 }: { name: string; size?: number }) {
  const paths: Record<string, string> = {
    grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
    chat: "M20 11.5a7.5 7.5 0 0 1-8 7.48L5 22l1.5-5.2A7.5 7.5 0 1 1 20 11.5Z",
    file: "M6 2h8l4 4v16H6zM14 2v5h5M9 12h6M9 16h6",
    box: "m3 7 9 5 9-5-9-4zM3 7v10l9 5 9-5V7M12 12v10",
    users: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
    gear: "M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06-2.1 2.1-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56v.08h-3v-.08a1.7 1.7 0 0 0-1.03-1.56 1.7 1.7 0 0 0-1.87.34l-.06.06-2.1-2.1.06-.06A1.7 1.7 0 0 0 7.1 15a1.7 1.7 0 0 0-1.56-1.03h-.08v-3h.08A1.7 1.7 0 0 0 7.1 9.94a1.7 1.7 0 0 0-.34-1.87L6.7 8l2.1-2.1.06.06a1.7 1.7 0 0 0 1.87.34 1.7 1.7 0 0 0 1.03-1.56v-.08h3v.08a1.7 1.7 0 0 0 1.03 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06 2.1 2.1-.06.07a1.7 1.7 0 0 0-.34 1.87 1.7 1.7 0 0 0 1.56 1.03h.08v3h-.08A1.7 1.7 0 0 0 19.4 15Z",
    search: "m21 21-4.35-4.35M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z",
    plus: "M12 5v14M5 12h14",
    arrow: "M5 12h14m-6-6 6 6-6 6",
    more: "M5 12h.01M12 12h.01M19 12h.01",
    bell: "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4",
    down: "m6 9 6 6 6-6",
    sparkle: "m12 2 1.75 6.25L20 10l-6.25 1.75L12 18l-1.75-6.25L4 10l6.25-1.75L12 2Z",
    check: "m5 12 4 4L19 6",
    download: "M12 3v12m0 0 4-4m-4 4-4-4M5 21h14",
    trend: "m3 17 6-6 4 4 8-9M15 6h6v6"
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}

const money = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export default function Home() {
  const [view, setView] = useState<View>("overview");
  const [command, setCommand] = useState("");
  const [messages, setMessages] = useState([{ role: "ai", text: "Namaste, Priya. What would you like to take care of today?" }]);
  const lowStock = products.filter((p) => p.stock <= p.threshold);
  const title = { overview: "Good morning, Priya", assistant: "DukaanSathi Assistant", invoices: "Invoices", products: "Products", customers: "Customers" }[view];

  async function sendCommand(event: FormEvent) {
    event.preventDefault();
    const query = command.trim();
    if (!query) return;
    let reply = "I can help with invoices, stock, customers, and today’s sales. Try asking about a product or customer.";
    const q = query.toLowerCase();
    if (q.includes("rice") && (q.includes("invoice") || q.includes("ramesh"))) reply = "Invoice INV-1049 created for Ramesh Kumar — 2 × Basmati Rice. Total: ₹1,600. Stock has been updated to 16 bags.";
    else if (q.includes("stock") || q.includes("how many")) reply = q.includes("rice") ? "You have 18 bags of Basmati Rice in stock. That’s comfortably above your reorder point of 8 bags." : "Two products need attention: Fortune Sunflower Oil (7 units) and Toor Dal (5 units).";
    else if (q.includes("sales") || q.includes("today")) reply = "Today’s sales are ₹12,480 across 14 invoices. Your average bill value is ₹891.";
    else if (q.includes("ramesh") || q.includes("customer")) reply = "Ramesh Kumar is an active customer. He has placed 8 orders, with total purchases of ₹13,740.";
    setMessages((current) => [...current, { role: "user", text: query }]);
    setCommand("");
    try {
      const response = await fetch(`${API_URL}/api/assistant`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: query }) });
      if (response.ok) reply = (await response.json()).reply;
    } catch {
      // The demo response above keeps the interface usable when the API is not running locally.
    }
    setMessages((current) => [...current, { role: "ai", text: reply }]);
  }

  const sideNav: { key: View; label: string; icon: string }[] = [
    { key: "overview", label: "Overview", icon: "grid" }, { key: "assistant", label: "AI assistant", icon: "chat" },
    { key: "invoices", label: "Invoices", icon: "file" }, { key: "products", label: "Products", icon: "box" }, { key: "customers", label: "Customers", icon: "users" }
  ];

  return <main className="app-shell">
    <aside className="sidebar">
      <button className="brand" onClick={() => setView("overview")} aria-label="DukaanSathi home"><span className="brand-mark">d</span><span>Dukaan<span>Sathi</span></span></button>
      <nav>{sideNav.map((item) => <button key={item.key} onClick={() => setView(item.key)} className={`nav-item ${view === item.key ? "active" : ""}`}><Icon name={item.icon} /><span>{item.label}</span>{item.key === "assistant" && <em>New</em>}</button>)}</nav>
      <div className="sidebar-bottom"><button className="nav-item"><Icon name="gear" /><span>Settings</span></button><div className="help-card"><span className="help-spark"><Icon name="sparkle" size={16} /></span><strong>Need a hand?</strong><p>Our support team is here for you.</p><button>Get help <Icon name="arrow" size={14} /></button></div><button className="profile"><span className="avatar">PS</span><span><strong>Priya Sharma</strong><small>Sharma General Store</small></span><Icon name="more" size={17} /></button></div>
    </aside>
    <section className="workspace">
      <header className="topbar"><div className="mobile-brand"><span className="brand-mark">d</span> DukaanSathi</div><div className="crumb"><span>{view === "overview" ? "Monday, 3 August" : "Sharma General Store"}</span><h1>{title}</h1></div><div className="top-actions"><button className="icon-button"><Icon name="search" /></button><button className="icon-button notification"><Icon name="bell" /><i /></button><button className="store-switch">Sharma General Store <Icon name="down" size={15} /></button></div></header>
      <div className="content">{view === "overview" ? <Overview go={setView} lowStock={lowStock.length} /> : view === "assistant" ? <Assistant messages={messages} command={command} setCommand={setCommand} send={sendCommand} /> : view === "invoices" ? <Invoices /> : view === "products" ? <Products /> : <Customers />}</div>
    </section>
  </main>;
}

function Overview({ go, lowStock }: { go: (view: View) => void; lowStock: number }) {
  return <><section className="hero-row"><div><p className="eyebrow">YOUR STORE AT A GLANCE</p><h2>Everything looks steady today.</h2><p className="muted">Here’s what’s happening in your shop right now.</p></div><button className="primary" onClick={() => go("assistant")}><Icon name="sparkle" size={17} /> Ask DukaanSathi</button></section>
    <section className="stats-grid"><Stat label="Today’s sales" value="₹12,480" change="18.4%" icon="trend" color="orange" note="vs. yesterday"/><Stat label="Invoices created" value="14" change="3 more" icon="file" color="blue" note="than yesterday"/><Stat label="Products in stock" value="86" change="4 added" icon="box" color="purple" note="this week"/><Stat label="Low stock items" value={String(lowStock)} change="Needs attention" icon="bell" color="red" note="reorder soon"/></section>
    <section className="dashboard-grid"><div className="panel sales-panel"><div className="panel-head"><div><p className="eyebrow">SALES OVERVIEW</p><h3>Sales this week</h3></div><button className="filter">This week <Icon name="down" size={14}/></button></div><div className="chart-total"><strong>₹68,240</strong><span><b>↑ 12.8%</b> vs. last week</span></div><div className="chart"><div className="y-labels"><span>20k</span><span>15k</span><span>10k</span><span>5k</span><span>0</span></div><div className="plot"><i/><i/><i/><i/><i/><svg viewBox="0 0 600 170" preserveAspectRatio="none"><defs><linearGradient id="fill" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#df8548" stopOpacity=".2"/><stop offset="1" stopColor="#df8548" stopOpacity="0"/></linearGradient></defs><path d="M0 142 C34 128 45 138 72 107 S115 124 145 94 S190 98 218 83 S255 101 290 56 S345 67 370 69 S405 42 435 53 S470 72 505 32 S557 47 600 14 L600 170 L0 170Z" fill="url(#fill)"/><path d="M0 142 C34 128 45 138 72 107 S115 124 145 94 S190 98 218 83 S255 101 290 56 S345 67 370 69 S405 42 435 53 S470 72 505 32 S557 47 600 14" fill="none" stroke="#d9773c" strokeWidth="3"/></svg><div className="days"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div></div></div></div><div className="panel action-panel"><div><p className="eyebrow">QUICK ACTIONS</p><h3>Get things done faster</h3></div><button onClick={() => go("assistant")}><span className="action-icon peach"><Icon name="file" /></span><span><strong>Create invoice</strong><small>Make a bill in seconds</small></span><Icon name="arrow" size={17}/></button><button onClick={() => go("products")}><span className="action-icon lavender"><Icon name="box" /></span><span><strong>Add a product</strong><small>Keep your inventory fresh</small></span><Icon name="arrow" size={17}/></button><button onClick={() => go("assistant")}><span className="action-icon mint"><Icon name="chat" /></span><span><strong>Ask the assistant</strong><small>Your business questions, answered</small></span><Icon name="arrow" size={17}/></button></div></section>
    <section className="bottom-grid"><RecentInvoices /><div className="panel low-stock"><div className="panel-head"><div><p className="eyebrow">INVENTORY WATCH</p><h3>Running low</h3></div><button onClick={() => go("products")}>View inventory <Icon name="arrow" size={14}/></button></div>{products.filter(p => p.stock <= p.threshold).map(p => <div className="stock-row" key={p.name}><div className={`product-thumb ${p.tone}`}>{p.name.split(" ")[0][0]}</div><div><strong>{p.name}</strong><small>{p.unit}</small></div><div><b>{p.stock} left</b><small>Reorder at {p.threshold}</small></div></div>)}</div></section></>;
}

function Stat({ label, value, change, icon, color, note }: {label:string;value:string;change:string;icon:string;color:string;note:string}) { return <div className="stat-card"><div className={`stat-icon ${color}`}><Icon name={icon}/></div><p>{label}</p><strong>{value}</strong><span className={color === "red" ? "warning" : "positive"}>{color === "red" ? "! " : "↑ "}{change}</span><small>{note}</small></div>; }
function RecentInvoices() { return <div className="panel invoice-panel"><div className="panel-head"><div><p className="eyebrow">RECENT ACTIVITY</p><h3>Recent invoices</h3></div><button>View all <Icon name="arrow" size={14}/></button></div><div className="table-wrap"><table><thead><tr><th>Invoice</th><th>Customer</th><th>Amount</th><th>Status</th></tr></thead><tbody>{invoices.slice(0,3).map(i=><tr key={i.id}><td><strong>{i.id}</strong><small>{i.date}</small></td><td>{i.customer}</td><td><strong>{money(i.amount)}</strong></td><td><span className={`status ${i.status.toLowerCase()}`}>{i.status}</span></td></tr>)}</tbody></table></div></div> }

function Assistant({ messages, command, setCommand, send }: {messages:{role:string;text:string}[];command:string;setCommand:(x:string)=>void;send:(e:FormEvent)=>void}) { const prompts=["Create an invoice for Ramesh with 2 bags of rice","How many bags of rice are left?","Show today’s sales"]; return <div className="assistant-page"><div className="assistant-intro"><span className="assistant-orb"><Icon name="sparkle" size={24}/></span><div><p className="eyebrow">YOUR AI BACK OFFICE</p><h2>How can I help with your shop?</h2><p>I can create invoices, check stock, find customers, and keep you up to speed on sales.</p></div></div><div className="chat-card"><div className="chat-messages">{messages.map((m,i)=><div className={`message ${m.role}`} key={i}>{m.role === "ai" && <span className="ai-dot"><Icon name="sparkle" size={14}/></span>}<p>{m.text}</p></div>)}</div><div className="suggestions">{prompts.map(p=><button key={p} onClick={()=>setCommand(p)}>{p}</button>)}</div><form onSubmit={send}><input value={command} onChange={e=>setCommand(e.target.value)} placeholder="Try: Create an invoice for Ramesh with 2 bags of rice"/><button className="send" aria-label="Send"><Icon name="arrow"/></button></form></div></div> }

function Invoices() {
  const [rows, setRows] = useState(invoices);
  const [customersList, setCustomersList] = useState<{ id: number; name: string }[]>([]);
  const [productsList, setProductsList] = useState<{ id: number; name: string; stock_quantity: number }[]>([]);
  const [customerId, setCustomerId] = useState("");
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const [invoiceResponse, customerResponse, productResponse] = await Promise.all([
          fetch(`${API_URL}/api/invoices`),
          fetch(`${API_URL}/api/customers`),
          fetch(`${API_URL}/api/products`)
        ]);
        const customerData = customerResponse.ok ? await customerResponse.json() : [];
        const productData = productResponse.ok ? await productResponse.json() : [];
        setCustomersList(customerData);
        setProductsList(productData);
        if (invoiceResponse.ok) {
          const invoiceData = await invoiceResponse.json();
          const transformed = invoiceData.map((invoice: { id: number; number: string; customer_id: number; total_amount: number; status: string; created_at: string }) => ({
            id: invoice.number,
            customer: customerData.find((customer: { id: number; name: string }) => customer.id === invoice.customer_id)?.name ?? `Customer #${invoice.customer_id}`,
            date: new Date(invoice.created_at).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }),
            amount: invoice.total_amount,
            status: invoice.status
          }));
          if (transformed.length) setRows(transformed);
        }
      } catch {
        setRows(invoices);
      }
    }
    load();
  }, []);

  useEffect(() => {
    if (!customerId && customersList.length) setCustomerId(String(customersList[0].id));
    if (!productId && productsList.length) setProductId(String(productsList[0].id));
  }, [customersList, productsList, customerId, productId]);

  async function createInvoice(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    if (!customerId || !productId || !quantity) return;
    const payload = {
      customer_id: Number(customerId),
      items: [{ product_id: Number(productId), quantity: Number(quantity) }]
    };
    const response = await fetch(`${API_URL}/api/invoices`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!response.ok) {
      setMessage("Could not create invoice. Check the selected stock and try again.");
      return;
    }
    const created = await response.json();
    const customerName = customersList.find((customer) => customer.id === Number(customerId))?.name ?? `Customer #${customerId}`;
    const productName = productsList.find((product) => product.id === Number(productId))?.name ?? "Product";
    setRows((current) => [
      {
        id: created.number,
        customer: customerName,
        date: new Date(created.created_at ?? Date.now()).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }),
        amount: created.total_amount,
        status: created.status ?? "Paid"
      },
      ...current
    ]);
    setMessage(`${productName} invoice created successfully.`);
    const productResponse = await fetch(`${API_URL}/api/products`);
    if (productResponse.ok) setProductsList(await productResponse.json());
  }

  return <div className="list-page"><div className="list-top"><div><p className="eyebrow">PAYMENTS & RECORDS</p><h2>Invoices</h2><p>Keep track of every sale, all in one place.</p></div></div><form onSubmit={createInvoice} className="entry-form"><select value={customerId} onChange={(event) => setCustomerId(event.target.value)}>{customersList.map((customer) => <option key={customer.id} value={customer.id}>{customer.name}</option>)}</select><select value={productId} onChange={(event) => setProductId(event.target.value)}>{productsList.map((product) => <option key={product.id} value={product.id}>{product.name} ({product.stock_quantity} left)</option>)}</select><input type="number" min="1" placeholder="Quantity" value={quantity} onChange={(event) => setQuantity(event.target.value)} /><button className="primary">Create invoice</button></form>{message && <p className="muted" style={{ marginTop: 12 }}>{message}</p>}<div className="panel full-table"><div className="toolbar"><div className="search-field"><Icon name="search" size={17}/><input placeholder="Search invoice or customer"/></div><button className="filter">All statuses <Icon name="down" size={14}/></button></div><table><thead><tr><th>Invoice</th><th>Customer</th><th>Date</th><th>Amount</th><th>Status</th><th/></tr></thead><tbody>{rows.map(i=><tr key={i.id}><td><strong>{i.id}</strong></td><td>{i.customer}</td><td>{i.date}</td><td><strong>{money(i.amount)}</strong></td><td><span className={`status ${i.status.toLowerCase()}`}>{i.status}</span></td><td><button className="more-btn"><Icon name="more"/></button></td></tr>)}</tbody></table></div></div> }
function Products() { const [items,setItems]=useState(products); const [name,setName]=useState(""); const [price,setPrice]=useState(""); const [stock,setStock]=useState(""); useEffect(()=>{fetch(`${API_URL}/api/products`).then(r=>r.ok?r.json():[]).then((data:{name:string;unit:string;price:number;stock_quantity:number;reorder_level:number;id:number}[])=>{if(data.length)setItems(data.map(p=>({name:p.name,unit:p.unit,price:p.price,stock:p.stock_quantity,threshold:p.reorder_level,tone:"salt",id:p.id})));}).catch(()=>undefined)},[]); async function add(e:FormEvent){e.preventDefault();if(name&&price&&stock){const body={name,unit:"unit",price:+price,stock_quantity:+stock,reorder_level:5};const res=await fetch(`${API_URL}/api/products`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});if(res.ok){const p=await res.json();setItems(x=>[...x,{name:p.name,unit:p.unit,price:p.price,stock:p.stock_quantity,threshold:p.reorder_level,tone:"salt",id:p.id}]);setName("");setPrice("");setStock("");}}} async function remove(p:{id?:number;name:string}){if(p.id) await fetch(`${API_URL}/api/products/${p.id}`,{method:"DELETE"});setItems(x=>x.filter(i=>i.name!==p.name))} return <div className="list-page"><div className="list-top"><div><p className="eyebrow">CATALOGUE & INVENTORY</p><h2>Products</h2><p>Add stock and manage your catalogue.</p></div></div><form onSubmit={add} className="entry-form"><input placeholder="Product name" value={name} onChange={e=>setName(e.target.value)}/><input placeholder="Price" type="number" value={price} onChange={e=>setPrice(e.target.value)}/><input placeholder="Stock" type="number" value={stock} onChange={e=>setStock(e.target.value)}/><button className="primary">Add product</button></form><div className="product-grid">{items.map(p=><article className="product-card" key={p.name}><div className={`product-visual ${p.tone}`}>{p.name[0]}</div><div className="product-copy"><h3>{p.name}</h3><p>{p.unit}</p><strong>{money(p.price)}</strong><div className="stock-line"><span>{p.stock} in stock</span><button onClick={()=>remove(p)}>Remove</button></div></div></article>)}</div></div> }
function Customers() { const [customers,setCustomers]=useState<{id?:number;name:string}[]>([]);const [name,setName]=useState("");useEffect(()=>{fetch(`${API_URL}/api/customers`).then(r=>r.ok?r.json():[]).then(setCustomers).catch(()=>setCustomers([{name:"Ramesh Kumar"},{name:"Meena Stores"}]))},[]);async function add(e:FormEvent){e.preventDefault();if(name.trim()){const res=await fetch(`${API_URL}/api/customers`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:name.trim()})});const customer=res.ok?await res.json():{name:name.trim()};setCustomers(x=>[...x,customer]);setName("")}} return <div className="list-page"><div className="list-top"><div><p className="eyebrow">YOUR CUSTOMER BOOK</p><h2>Customers</h2><p>Add and manage customer records.</p></div></div><form onSubmit={add} className="entry-form"><input placeholder="Customer name" value={name} onChange={e=>setName(e.target.value)}/><button className="primary">Add customer</button></form><div className="customer-grid">{customers.map((c,i)=><article className="customer-card" key={c.id??c.name}><span className="customer-avatar">{c.name.split(" ").map(s=>s[0]).join("")}</span><div><h3>{c.name}</h3><p>{i+1} orders · Active customer</p><strong>{money((i+1)*4680)} <small>lifetime value</small></strong></div></article>)}</div></div> }
