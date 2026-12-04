# SupplySphere
Educational manufacturing & supply-chain operations MVP based on Project 15 assessment brief.

## Included
- Next.js + TypeScript dashboard (procurement, inventory, production and quality snapshots)
- Express REST API with PostgreSQL persistence, validation, role checks and transactional stock receipt
- FastAPI planning/analytics service (material requirements and inventory summary)
- PostgreSQL schema/seed data, Redis service, Docker Compose, API tests and GitHub Actions CI

> This is a demonstrable MVP, not a claim that all 15 advanced assessments are production-complete. Supplier/shipping integrations are sandbox-ready stubs; authentication is a demo role-header guard and must be replaced before deployment.

## Run with Docker
1. Install Docker Desktop.
2. Copy `.env.example` to `.env` and optionally change local passwords.
3. Run `docker compose up --build`.
4. Open UI: http://localhost:3000
5. Express API: http://localhost:4000/api/health
6. FastAPI docs: http://localhost:8000/docs

The database is initialized from `db/init.sql`. To reset demo data: `docker compose down -v` then `docker compose up --build`.

## Run services locally
- API: `cd api && npm install && npm run dev`
- Planning: `cd planning && pip install -r requirements.txt && uvicorn main:app --reload --port 8000`
- Web: `cd web && npm install && npm run dev`
Set `DATABASE_URL=postgresql://supply:supplypass@localhost:5432/supplysphere` for local API execution.

## Demo roles
Send `x-role: procurement`, `warehouse`, `planner`, `quality`, or `admin` to API endpoints. The UI uses `admin` for the demo. This is intentionally simple and is not secure authentication.

## API examples
- `GET /api/suppliers`
- `POST /api/suppliers` (procurement/admin)
- `GET /api/items`
- `GET /api/inventory` (warehouse/admin)
- `POST /api/receipts` (warehouse/admin; idempotency key required)
- `GET /api/work-orders`
- `POST /api/work-orders` (planner/admin)
- `GET /api/health`
- FastAPI `POST /planning/mrp` with `{ "orders":[{"sku":"FG-100","quantity":5}], "bom":[{"finished_sku":"FG-100","component_sku":"RM-STEEL","quantity_per_unit":2}], "stock":{"RM-STEEL":6} }`

## Tests
`cd api && npm test`; `cd planning && pytest`.
Tests are included; execute them in an environment with dependencies installed.

## Structure
- `web/` Next.js UI
- `api/` Express API and PostgreSQL access
- `planning/` FastAPI MRP service
- `db/init.sql` schema and synthetic seed data
- `docs/PROJECT_REPORT.md` report source
