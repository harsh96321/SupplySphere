'use client';
import {useEffect,useState} from 'react';
const API=process.env.NEXT_PUBLIC_API_URL||'http://localhost:4000';
type Inventory={sku:string;name:string;warehouse:string;quantity:number;reorder_level:number;low_stock:boolean};
type WorkOrder={id:number;order_number:string;product_sku:string;quantity:number;status:string};
export default function Home(){
 const [inventory,setInventory]=useState<Inventory[]>([]),[orders,setOrders]=useState<WorkOrder[]>([]),[suppliers,setSuppliers]=useState<any[]>([]),[error,setError]=useState('');
 async function load(){try{const h={'x-role':'admin'};const [i,w,s]=await Promise.all([fetch(API+'/api/inventory',{headers:h}),fetch(API+'/api/work-orders',{headers:h}),fetch(API+'/api/suppliers',{headers:h})]);if(!i.ok||!w.ok||!s.ok)throw Error('API unavailable');setInventory(await i.json());setOrders(await w.json());setSuppliers(await s.json());setError('')}catch(e){setError('Could not load live data. Start the Docker services and refresh.')}}
 useEffect(()=>{load()},[]);
 const low=inventory.filter(x=>x.low_stock).length;
 return <main><header><div><small>MANUFACTURING OPERATIONS PLATFORM</small><h1>SupplySphere</h1><p>Procurement · Inventory · Production · Quality</p></div><button onClick={load}>↻ Refresh data</button></header>
 <section className="welcome"><div><span className="pill">OPERATIONS OVERVIEW</span><h2>Good day, Operations Team</h2><p>Monitor material availability and production execution from one workspace.</p></div><div className="date">LIVE WORKSPACE<br/><b>Demo environment</b></div></section>
 {error&&<p className="error">{error}</p>}
 <section className="metrics"><article><span>Active suppliers</span><b>{suppliers.length}</b><small>Registered partners</small></article><article><span>Tracked SKUs</span><b>{inventory.length}</b><small>Across warehouses</small></article><article><span>Low-stock alerts</span><b className={low?'warn':''}>{low}</b><small>At or below reorder level</small></article><article><span>Work orders</span><b>{orders.length}</b><small>Production queue</small></article></section>
 <section className="panels"><article className="panel"><div className="panelhead"><div><h3>Inventory position</h3><p>On-hand quantity and reorder thresholds</p></div><span className="tag">WAREHOUSE</span></div><div className="table"><div className="tr th"><span>Material / SKU</span><span>Warehouse</span><span>On hand</span><span>Status</span></div>{inventory.map(x=><div className="tr" key={x.sku}><span><b>{x.name}</b><small>{x.sku}</small></span><span>{x.warehouse}</span><b>{x.quantity}</b><span className={x.low_stock?'status low':'status good'}>{x.low_stock?'Reorder':'Healthy'}</span></div>)}{!inventory.length&&<p className="empty">No inventory records yet.</p>}</div></article>
 <article className="panel"><div className="panelhead"><div><h3>Production work orders</h3><p>Latest planned manufacturing jobs</p></div><span className="tag">PLANNING</span></div>{orders.map(o=><div className="order" key={o.id}><div><b>{o.order_number}</b><small>{o.product_sku} · {o.quantity} units</small></div><span className="status good">{o.status}</span></div>)}{!orders.length&&<p className="empty">No work orders yet. Create them through the API.</p>}</article></section>
 <footer>SupplySphere · Project 15 · Educational demonstration · Synthetic data only</footer></main>
}
