# Worked Example (Scenario A — Small Constrained Project): KiranaSync Offline Inventory & Invoicing

## Phase 1–2: Requirements, Constraints & Sizing
- **Context:** 2-person engineering team building an inventory and invoicing tool for 1,500 daily small-shop clerks on low-end Android phones (2 GB RAM, Android Go class) with intermittent 3G/4G links.
- **Constraints:** Infrastructure budget <=$25/month; 99.5% availability SLO (216.0 min/mo error budget); uninterrupted offline invoicing required during signal drops.
- **Back-of-Envelope Sizing:**
  - Traffic: 15,000 req/day = **0.174 avg QPS**; 10x morning/evening retail peak = **1.74 peak QPS**.
  - Storage: 3,000 writes/day x 1.5 KB = **1.53 GB/year raw** (7.65 GB over 5 years).
- **Top 3 Driving Characteristics:** (1) Offline-first reliability on flaky 3G, (2) Low RAM/CPU/bandwidth footprint, (3) Ultra-low operational cost and 2-developer simplicity.

## Phase 3: Options Explored & Key ADR
- **Option 1 (Chosen):** Lightweight TypeScript PWA (IndexedDB + durable Outbox) + Single-node Go/FastAPI Monolith + **SQLite (WAL mode) + Litestream** continuous S3/R2 backup on one $12–$20/mo VPS behind Caddy TLS.
- **Option 2 (Rejected):** Managed Kubernetes + 3 microservices + Managed PostgreSQL + Redis + Kafka ($400+/mo; >16x over budget and excessive ops burden for 1.74 peak QPS).
- **Option 3 (Rejected):** Cloud-first thin web app with no local datastore (blocks shop-floor billing whenever cellular connectivity drops).
- **ADR-0001 (Type 2 -> Reversible via Repository Port):** *In the context of KiranaSync persistence, facing a $25/mo budget and 1.74 peak QPS, we decided for SQLite WAL + Litestream and neglected managed Postgres/microservices, to achieve sub-millisecond local I/O and ~$15/mo total cost, accepting single-node write concurrency and brief restart failover.*
  - **Failure Mode & Mitigation:** VPS disk loss -> continuous Litestream WAL streaming to S3/R2 + automated weekly restore test; outgrowing single-writer ceiling (tripwire: >100 sustained write QPS or multi-server horizontal scaling) -> swap SQLite adapter behind `RepositoryPort` to PostgreSQL.

## Phase 4: Architecture Blueprint (Mermaid Parity Verified)
```mermaid
C4Container
  title Container Diagram — KiranaSync
  Person(clerk, "Shop Clerk", "2 GB RAM Android phone, flaky 3G")
  System_Boundary(ks, "KiranaSync") {
    Container(pwa_client, "Offline-First PWA", "TypeScript + IndexedDB", "Local catalog, invoice creation, mutation outbox")
    Container(api_server, "KiranaSync Monolith", "Go / FastAPI + Caddy", "Auth, sync API, invoice numbering")
    ContainerDb(sqlite_db, "Primary Datastore", "SQLite WAL", "Authoritative invoices & inventory")
    Container(litestream, "WAL Backup Agent", "Litestream", "Continuous S3/R2 replication")
  }
  System_Ext(obj_store, "Object Storage", "S3 / R2 backup target")
  Rel(clerk, pwa_client, "Creates invoices offline", "Touch/Local")
  Rel(pwa_client, api_server, "Pushes outbox / pulls deltas", "HTTPS JSON + Gzip")
  Rel(api_server, sqlite_db, "Reads/Writes", "Local File WAL")
  Rel(litestream, sqlite_db, "Streams WAL", "Local File")
  Rel(litestream, obj_store, "Replicates snapshots", "HTTPS")
```

### Component Inventory
| Component ID | Type | Responsibility | Key NFR Guardrail |
| :--- | :--- | :--- | :--- |
| `pwa_client` | Container | Offline UI, local IndexedDB store, outbox queue | Light initial bundle; <=20 rows/page; WebP thumbnails; explicit `Saved locally` vs `Synced` badges |
| `api_server` | Container | Auth, idempotent sync batch endpoint, PDF export | `Idempotency-Key` `(client_id, mutation_id)` deduplication; `Save-Data` header honored |
| `sqlite_db` | Datastore | Durable ACID storage in `journal_mode=WAL` | Single-writer busy timeout 5s; composite indexes on `(shop_id, updated_at, id)` |
| `litestream` | Container | Continuous WAL streaming backup | Automated restore verification script weekly |

## Phase 5–6: Execution Strategy
- **Single Sequential Agent Selected:** A 2-developer monolith with a tightly coupled offline sync contract finishes faster in one tight sequential session than across parallel worktrees. Sequence: (1) Sync contract & SQLite schema, (2) Server sync/auth endpoints, (3) PWA IndexedDB outbox + rebase UI, (4) Offline/flaky-network automated verification.
