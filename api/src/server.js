const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { z } = require('zod');
const db = require('./db');
const app = express();
app.use(helmet()); app.use(cors()); app.use(express.json({limit:'1mb'}));
app.use(rateLimit({windowMs:60000,max:120}));
const roles = {
 '/api/suppliers':['procurement','admin'], '/api/receipts':['warehouse','admin'],
 '/api/inventory':['warehouse','admin'], '/api/work-orders':['planner','admin']
};
app.use('/api', (req,res,next) => {
 const allowed = roles[req.path];
 if (allowed && !allowed.includes(req.header('x-role'))) return res.status(403).json({error:'Forbidden: role not permitted'});
 next();
});
app.get('/api/health', async (req,res) => {
 try { await db.query('SELECT 1'); res.json({status:'ok',database:'connected'}); }
 catch { res.status(503).json({status:'degraded',database:'unavailable'}); }
});
app.get('/api/suppliers', async (req,res,next)=>{try{res.json((await db.query('SELECT * FROM suppliers ORDER BY id')).rows)}catch(e){next(e)}});
app.post('/api/suppliers', async (req,res,next)=>{
 const parsed=z.object({name:z.string().min(2).max(140),email:z.string().email()}).safeParse(req.body);
 if(!parsed.success)return res.status(400).json({error:'Invalid supplier data',details:parsed.error.flatten()});
 try{const r=await db.query('INSERT INTO suppliers(name,email) VALUES($1,$2) RETURNING *',[parsed.data.name,parsed.data.email]);res.status(201).json(r.rows[0])}catch(e){if(e.code==='23505')return res.status(409).json({error:'Supplier email already exists'});next(e)}
});
app.get('/api/items',async(req,res,next)=>{try{res.json((await db.query('SELECT * FROM items ORDER BY sku')).rows)}catch(e){next(e)}});
app.get('/api/inventory',async(req,res,next)=>{try{res.json((await db.query(`SELECT i.sku,i.name,w.name warehouse,iv.quantity,i.reorder_level,
 CASE WHEN iv.quantity<=i.reorder_level THEN true ELSE false END low_stock
 FROM inventory iv JOIN items i ON i.id=iv.item_id JOIN warehouses w ON w.id=iv.warehouse_id ORDER BY i.sku`)).rows)}catch(e){next(e)}});
app.post('/api/receipts',async(req,res,next)=>{
 const s=z.object({idempotencyKey:z.string().min(8).max(100),supplierId:z.number().int().positive(),itemId:z.number().int().positive(),warehouseId:z.number().int().positive(),quantity:z.number().int().positive().max(100000)}).safeParse(req.body);
 if(!s.success)return res.status(400).json({error:'Invalid receipt',details:s.error.flatten()});
 const c=await db.connect();
 try{
  await c.query('BEGIN');
  const prior=await c.query('SELECT * FROM receipts WHERE idempotency_key=$1',[s.data.idempotencyKey]);
  if(prior.rowCount){await c.query('COMMIT');return res.status(200).json({receipt:prior.rows[0],duplicate:true})}
  const d=s.data;
  const r=await c.query('INSERT INTO receipts(idempotency_key,supplier_id,item_id,warehouse_id,quantity) VALUES($1,$2,$3,$4,$5) RETURNING *',[d.idempotencyKey,d.supplierId,d.itemId,d.warehouseId,d.quantity]);
  await c.query('INSERT INTO inventory(item_id,warehouse_id,quantity) VALUES($1,$2,$3) ON CONFLICT(item_id,warehouse_id) DO UPDATE SET quantity=inventory.quantity+EXCLUDED.quantity',[d.itemId,d.warehouseId,d.quantity]);
  await c.query("INSERT INTO stock_ledger(item_id,warehouse_id,movement,quantity,reference) VALUES($1,$2,'receipt',$3,$4)",[d.itemId,d.warehouseId,d.quantity,d.idempotencyKey]);
  await c.query('COMMIT');res.status(201).json({receipt:r.rows[0],duplicate:false});
 }catch(e){await c.query('ROLLBACK');if(e.code==='23503')return res.status(400).json({error:'Unknown supplier, item or warehouse'});next(e)}finally{c.release()}
});
app.get('/api/work-orders',async(req,res,next)=>{try{res.json((await db.query('SELECT * FROM work_orders ORDER BY id DESC')).rows)}catch(e){next(e)}});
app.post('/api/work-orders',async(req,res,next)=>{
 const s=z.object({orderNumber:z.string().min(3).max(40),productSku:z.string().min(2),quantity:z.number().int().positive()}).safeParse(req.body);
 if(!s.success)return res.status(400).json({error:'Invalid work order',details:s.error.flatten()});
 try{const d=s.data;const r=await db.query('INSERT INTO work_orders(order_number,product_sku,quantity) VALUES($1,$2,$3) RETURNING *',[d.orderNumber,d.productSku,d.quantity]);res.status(201).json(r.rows[0])}catch(e){if(e.code==='23505')return res.status(409).json({error:'Order number already exists'});next(e)}
});
app.use((err,req,res,next)=>{console.error({message:err.message,requestId:req.header('x-request-id')});res.status(500).json({error:'Internal server error'})});
if(require.main===module)app.listen(process.env.PORT||4000,()=>console.log('SupplySphere API listening'));
module.exports=app;
