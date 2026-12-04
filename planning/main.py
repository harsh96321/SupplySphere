from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from typing import Dict, List
app = FastAPI(title="SupplySphere Planning & Analytics", version="1.0.0")
class Order(BaseModel):
    sku: str = Field(min_length=1)
    quantity: int = Field(gt=0)
class BomLine(BaseModel):
    finished_sku: str
    component_sku: str
    quantity_per_unit: float = Field(gt=0)
class MRPRequest(BaseModel):
    orders: List[Order]
    bom: List[BomLine]
    stock: Dict[str, float]
@app.get("/health")
def health(): return {"status":"ok"}
@app.post("/planning/mrp")
def mrp(data: MRPRequest):
    required: Dict[str,float] = {}
    for order in data.orders:
        lines=[line for line in data.bom if line.finished_sku==order.sku]
        if not lines: raise HTTPException(422, f"No BOM defined for {order.sku}")
        for line in lines:
            required[line.component_sku]=required.get(line.component_sku,0)+line.quantity_per_unit*order.quantity
    result=[]
    for sku, qty in required.items():
        available=data.stock.get(sku,0)
        result.append({"component_sku":sku,"required":qty,"available":available,"shortage":max(qty-available,0)})
    return {"requirements":result,"total_shortage_lines":sum(1 for x in result if x["shortage"]>0)}
@app.post("/analytics/inventory")
def inventory_summary(stock: Dict[str,float]):
    if any(v<0 for v in stock.values()): raise HTTPException(422,"Stock cannot be negative")
    return {"sku_count":len(stock),"total_units":sum(stock.values()),"low_stock_skus":[k for k,v in stock.items() if v<10]}
