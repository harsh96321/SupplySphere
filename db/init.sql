CREATE TABLE IF NOT EXISTS suppliers (
 id SERIAL PRIMARY KEY, name VARCHAR(140) NOT NULL, email VARCHAR(180) UNIQUE NOT NULL,
 status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active','on_hold'))
);
CREATE TABLE IF NOT EXISTS items (
 id SERIAL PRIMARY KEY, sku VARCHAR(40) UNIQUE NOT NULL, name VARCHAR(140) NOT NULL,
 unit VARCHAR(20) NOT NULL DEFAULT 'pcs', reorder_level INTEGER NOT NULL DEFAULT 0 CHECK (reorder_level >= 0)
);
CREATE TABLE IF NOT EXISTS warehouses (id SERIAL PRIMARY KEY, name VARCHAR(100) NOT NULL UNIQUE);
CREATE TABLE IF NOT EXISTS inventory (
 item_id INTEGER REFERENCES items(id), warehouse_id INTEGER REFERENCES warehouses(id),
 quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0), PRIMARY KEY(item_id, warehouse_id)
);
CREATE TABLE IF NOT EXISTS stock_ledger (
 id BIGSERIAL PRIMARY KEY, item_id INTEGER NOT NULL REFERENCES items(id),
 warehouse_id INTEGER NOT NULL REFERENCES warehouses(id), movement VARCHAR(30) NOT NULL,
 quantity INTEGER NOT NULL CHECK (quantity > 0), reference VARCHAR(100), created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS receipts (
 id SERIAL PRIMARY KEY, idempotency_key VARCHAR(100) UNIQUE NOT NULL,
 supplier_id INTEGER REFERENCES suppliers(id), item_id INTEGER REFERENCES items(id),
 warehouse_id INTEGER REFERENCES warehouses(id), quantity INTEGER NOT NULL CHECK (quantity > 0),
 received_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS work_orders (
 id SERIAL PRIMARY KEY, order_number VARCHAR(40) UNIQUE NOT NULL, product_sku VARCHAR(40) NOT NULL,
 quantity INTEGER NOT NULL CHECK (quantity > 0),
 status VARCHAR(20) NOT NULL DEFAULT 'planned' CHECK (status IN ('planned','released','completed','on_hold')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS quality_inspections (
 id SERIAL PRIMARY KEY, work_order_id INTEGER REFERENCES work_orders(id),
 result VARCHAR(20) NOT NULL CHECK (result IN ('pass','fail','pending')), notes TEXT DEFAULT '',
 inspected_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
INSERT INTO suppliers(name,email) VALUES ('Northstar Metals','orders@northstar.example'),('Apex Components','sales@apex.example') ON CONFLICT(email) DO NOTHING;
INSERT INTO items(sku,name,unit,reorder_level) VALUES
 ('RM-STEEL','Steel Sheet','kg',20),('RM-BOLT','Fasteners','pcs',100),('FG-100','Assembly Unit','pcs',5)
ON CONFLICT(sku) DO NOTHING;
INSERT INTO warehouses(name) VALUES ('Main Warehouse') ON CONFLICT(name) DO NOTHING;
INSERT INTO inventory(item_id,warehouse_id,quantity)
SELECT i.id,w.id,CASE i.sku WHEN 'RM-STEEL' THEN 120 WHEN 'RM-BOLT' THEN 450 ELSE 18 END
FROM items i CROSS JOIN warehouses w ON CONFLICT(item_id,warehouse_id) DO NOTHING;
