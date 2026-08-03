from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field

class ProductIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    unit: str = "unit"
    price: float = Field(gt=0)
    stock_quantity: int = Field(ge=0)
    reorder_level: int = Field(ge=0, default=5)
class ProductOut(ProductIn):
    id: int
    model_config = ConfigDict(from_attributes=True)
class CustomerIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    phone: str | None = None
class CustomerOut(CustomerIn):
    id: int
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)
class InvoiceLineIn(BaseModel):
    product_id: int
    quantity: int = Field(gt=0)
class InvoiceIn(BaseModel):
    customer_id: int
    items: list[InvoiceLineIn] = Field(min_length=1)
class InvoiceOut(BaseModel):
    id: int
    number: str
    customer_id: int
    total_amount: float
    status: str
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)
class LoginIn(BaseModel):
    email: str
    password: str
class AssistantIn(BaseModel):
    message: str = Field(min_length=1, max_length=1000)
