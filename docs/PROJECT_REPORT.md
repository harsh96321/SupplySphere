# SupplySphere – Project Report

## 1. Introduction
SupplySphere is an educational manufacturing operations platform for procurement, warehouse inventory, production planning and quality workflows. It is based on Project 15 of the supplied learner assessment handbook.

## 2. Problem Statement
Manufacturers need a consistent view of suppliers, received materials, stock levels and production demand. Disconnected records can lead to stock mismatches, duplicate receipts, material shortages and delayed work orders.

## 3. Objectives
- Maintain supplier and item master data.
- Record goods receipts and update warehouse stock.
- Preserve an auditable stock movement ledger.
- Track production work orders.
- Calculate component requirements and shortages from a bill of materials.
- Provide an operational dashboard and automated test starting points.

## 4. Technology Stack
| Layer | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript, CSS |
| Business API | Node.js, Express, Zod |
| Planning / analytics | Python, FastAPI, Pydantic |
| Database | PostgreSQL |
| Cache/job infrastructure | Redis service included in Compose |
| Delivery | Docker, Docker Compose, GitHub Actions |
| Tests | Node test runner, pytest / HTTPX |

## 5. Architecture
The browser dashboard calls the Express REST API. Express owns operational records and writes to PostgreSQL. The separate FastAPI service performs material requirement calculations and analytics without becoming a second owner of operational data. Redis is provisioned for future caching and asynchronous jobs.

## 6. Main Modules
1. Suppliers – supplier master records with unique email validation.
2. Items and warehouses – item catalogue and warehouse stock.
3. Goods receipt – validated receipt creation, transactional stock update and ledger entry.
4. Inventory – on-hand quantities, reorder levels and low-stock flags.
5. Work orders – planned manufacturing jobs.
6. MRP – component demand and shortage calculation from BOM lines.
7. Dashboard – supplier, SKU, low-stock and work-order summaries.
8. Quality – schema foundation for inspection results; full inspection workflow is a future extension.

## 7. Database Design
The schema contains suppliers, items, warehouses, inventory, stock_ledger, receipts, work_orders and quality_inspections. Foreign keys preserve references, check constraints prevent negative stock/invalid quantities, and unique constraints protect supplier email, SKU, order number and receipt idempotency key.

## 8. Important Workflow: Goods Receipt
The API validates the request, starts a database transaction, checks the idempotency key, creates a receipt, increments the relevant inventory row and inserts a stock-ledger movement. The transaction commits only when all writes succeed. A repeated idempotency key returns the existing receipt and does not add stock again.

## 9. Material Requirements Planning
For each production order, the planning service multiplies order quantity by the BOM component quantity per finished unit. It aggregates demand by component and compares required quantity with available stock to calculate shortages. The result is deterministic and includes explicit inputs, making assumptions reviewable.

## 10. Security and Reliability
The API uses Helmet, rate limiting, server-side schema validation, parameterized SQL, role allow-lists and safe error responses. Demo role headers are not authentication and must be replaced with verified JWT/session identity, refresh/revocation and resource-level authorization before real deployment. Database credentials are configured through environment variables. Receipt processing uses transactions and idempotency.

## 11. Testing
The repository includes API contract/validation tests and FastAPI tests for a shortage calculation and invalid order quantity. GitHub Actions runs both suites. The tests are starter coverage; integration tests against a live PostgreSQL instance, end-to-end browser tests, concurrency tests and security testing remain necessary for assessment completion.

## 12. Running the Project
Copy `.env.example` to `.env`, then run `docker compose up --build`. The dashboard is available at port 3000, Express at port 4000 and FastAPI documentation at port 8000. PostgreSQL initializes from `db/init.sql`.

## 13. Limitations and Future Scope
This submission is a runnable MVP and does not claim completion of all 15 advanced assessments. Further work should implement full JWT/RBAC and plant-level scopes, purchase orders and approvals, BOM version management, material reservation/consumption with row locking, batch traceability, quality hold/release, dispatch, supplier/shipping sandbox integrations, barcode scanning, CSV/EDI validation, background workers, observability, backup/restore, deployment and comprehensive E2E/security/concurrency tests.

## 14. Conclusion
SupplySphere demonstrates a modular foundation for manufacturing supply-chain operations. It provides a working vertical slice from supplier and item records through receipt and inventory update, plus production work-order visibility and a separate MRP calculation service. The architecture and documented limitations provide a clear path for completing the broader assessment.

## 15. Assessment Mapping
| Assessment area | Included evidence / status |
|---|---|
| 01 Frontend | Dashboard included; module screens are MVP scope |
| 02 Backend APIs | Supplier, item, inventory, receipt, work-order endpoints |
| 03 Database | PostgreSQL schema and seed data |
| 04 Authorization | Demo role allow-list; production auth pending |
| 05 Python MRP | FastAPI MRP endpoint |
| 06 Analytics | Basic inventory analytics endpoint |
| 07 Workflow engine | Receipt workflow implemented; full production lifecycle pending |
| 08 Integrations | Integration adapters remain future work |
| 09 Docker | Compose stack and health checks |
| 10 Git governance | CI workflow included; branch protection is repository configuration |
| 11 CI/CD | Test workflow included; deployment pipeline pending |
| 12 Testing | Starter validation and MRP tests; concurrency/E2E pending |
| 13 API docs | FastAPI OpenAPI; Express endpoint guide in README |
| 14 Deployment | Local container deployment; production deployment pending |
| 15 Incident simulation | Idempotency and transaction foundations; incident playbooks pending |
