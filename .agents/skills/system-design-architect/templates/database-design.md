# Database Architecture & Schema Design: <Domain / System>

- **Primary Engine & Version:** <e.g., PostgreSQL 16 / SQLite 3.45 WAL>
- **Isolation Default:** <e.g., Read Committed; per-tx `SERIALIZABLE` for ledger transfers>
- **Data Ownership Model:** <Schema-per-module / Database-per-service>

## 1. Entity-Relationship Model
```mermaid
erDiagram
  TENANT ||--o{ RESOURCE : owns
  RESOURCE ||--o{ AUDIT_EVENT : emits
  TENANT {
    uuid id PK
    text slug UK
    timestamptz created_at
  }
  RESOURCE {
    uuid id PK
    uuid tenant_id FK
    text status
    bigint version
    timestamptz created_at
  }
```

## 2. Table Specifications & Ownership
| Table / Schema | Owner Module | Primary Key | Tenancy / Partition Key | Retention / Erasure Policy |
| :--- | :--- | :--- | :--- | :--- |
| `<schema>.<table>` | `<module>` | UUIDv7 / BigInt | `tenant_id` | Soft delete / Hard delete / Crypto-shred |

## 3. DDL, Constraints & Indexing Strategy
> Enforce uniqueness, non-negative balances, and non-overlapping ranges via database constraints first—not application `if` checks.

```sql
-- Example PostgreSQL DDL skeleton
CREATE TABLE <schema>.<table_name> (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'active', 'closed')),
  amount_minor BIGINT NOT NULL CHECK (amount_minor >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Composite B-tree matching tenant filter + keyset pagination sort order
CREATE INDEX CONCURRENTLY idx_<table>_tenant_created_id
  ON <schema>.<table_name> (tenant_id, created_at DESC, id DESC);
```

## 4. Access Patterns, Pagination & Concurrency Controls
| Query / Mutation | Index Used | Pagination / Cap | Isolation / Concurrency Guard |
| :--- | :--- | :--- | :--- |
| List by tenant | `idx_<table>_tenant_created_id` | Keyset cursor, max 50 | Read Committed |
| Mutate balance/quota | PK index | N/A | Atomic `UPDATE ... WHERE` or `SELECT ... ORDER BY id FOR UPDATE` |

## 5. Zero-Downtime Migration Plan (Expand-Migrate-Contract)
1. **Expand Migration:** <Additive nullable DDL; `SET lock_timeout = '2s'`; `CREATE INDEX CONCURRENTLY`>
2. **Dual-Write & Batched Backfill:** <Batch size 1,000 rows, resumable cursor job>
3. **Tighten Constraints:** <`ADD CONSTRAINT ... NOT VALID` -> `VALIDATE CONSTRAINT` -> `SET NOT NULL`>
4. **Contract Release (Separate Later Deploy):** <Drop legacy columns only after zero readers verified>

## 6. Backup, Replication & Caching Plan
- **RPO / RTO Targets:** <e.g., RPO <5 min, RTO <30 min; tested restore cadence>
- **Read-Your-Writes Handling:** <Primary-pinning window / WAL LSN routing>
- **Caching Rules:** <Cache-aside keys, jittered TTLs, invalidation trigger, stampede guard>
