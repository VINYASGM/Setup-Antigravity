# Database Architecture & Data Engineering Reference

Load this reference during Phase 4–5 database design. **Default rule:** Start with **PostgreSQL** (or **SQLite in WAL mode** for single-node, embedded, or ultra-low-budget workloads) unless concrete access patterns justify the operational overhead of a specialized second engine.

## 1. Requirement-Driven Database Selection Matrix

| Workload Driver | Recommended Primary Engine | Avoid / Red-Flag Choice | Operational Notes |
| :--- | :--- | :--- | :--- |
| General OLTP, relational integrity, ACID, mixed JSON/search/vectors | **PostgreSQL** (`jsonb`, FTS, `pgvector`, PostGIS, TimescaleDB) | Adding MongoDB + Elasticsearch + vector DB on Day 1 | Handles most relational, document, spatial, and vector workloads in one operational engine. |
| Single-VPS low-budget app, local-first mobile/desktop, modest write concurrency | **SQLite (WAL mode)** + **Litestream** S3 backup | Managed multi-node DB cluster costing $200+/mo | Unlimited concurrent readers, single writer; zero network hop; avoid for multi-server concurrent writes. |
| Heterogeneous nested aggregates always read/written whole (CMS, product catalogs) | **Document DB (MongoDB, Couchbase, CouchDB)** — or Postgres `jsonb` first | Using a document DB as a relational DB in disguise (heavy cross-collection joins) | Multi-document transactions give snapshot isolation (still vulnerable to write skew); plan denormalization sync. |
| Massive write-heavy telemetry, multi-region AP availability, wide partitions | **Cassandra / ScyllaDB** or **DynamoDB** | Single-node RDBMS for 100k+ sustained write QPS | Requires query-first denormalized partition-key design; LSM-tree write optimization. |
| High-frequency time-series metrics / IoT with time-window rollups | **TimescaleDB** (Postgres hypertables), **ClickHouse**, or **InfluxDB** | Unpartitioned row-store table with massive B-tree bloat | Automate chunk compression and retention drop policies. |
| Deep multi-hop graph traversal (fraud rings, social/permission graphs) | **Neo4j** / **Amazon Neptune** (or **Apache AGE** on Postgres first) | MongoDB or deep recursive SQL JOINs (>4 hops at scale) | Distributed graph sharding is hard; isolate graph workloads cleanly. |
| Sub-millisecond cache, rate-limit counters, ephemeral sessions, pub/sub | **Valkey / Redis** (Linux Foundation Valkey avoids 2024 Redis license shifts) | Treating in-memory cache as sole durable primary financial store | Always set `maxmemory`, eviction policy, and jittered TTLs. |
| Analytical OLAP scans over billions of rows | **ClickHouse / BigQuery / DuckDB** | Running heavy BI `GROUP BY` scans on primary OLTP Postgres | Decouple via CDC or async export so OLAP never starves OLTP. |

## 2. Normalization, Data Ownership & Indexing Rules

- **Normalize to 3NF by default** for write integrity; denormalize *only* for measured read bottlenecks with an explicit sync or invalidation owner.
- **Strict Data Ownership:** Every module/service exclusively owns its tables or PostgreSQL schema (`identity.*`, `billing.*`). Forbid cross-module foreign keys or direct table reads across bounded contexts—communicate through module contracts or published events.
- **PostgreSQL Index Selection (Verify with `EXPLAIN (ANALYZE, BUFFERS)`):**
  - **B-Tree (Default):** Equality, ranges (`<`, `>`, `BETWEEN`), `ORDER BY`, prefix `LIKE 'abc%'`, unique constraints, index-only scans (`INCLUDE`). Place equality columns *before* range columns in composite indexes.
  - **Partial Index (`WHERE status = 'pending'`):** Drastically shrinks index footprint and write overhead when queries target a hot subset.
  - **GIN:** Arrays, `jsonb` containment (`@>`), full-text `tsvector`, `pg_trgm`. High write tax—effective only when matches are selective.
  - **BRIN:** Huge append-only physically ordered tables (`pg_stats.correlation` near +1 or -1); tiny KiB footprint for coarse range scans.
  - **GiST / SP-GiST:** Geospatial (PostGIS), exclusion constraints (non-overlapping bookings), nearest-neighbor lookups.
  - **Hash:** Rarely outperforms deduplicated B-tree except on very long equality-only keys; measure before using.
- **Pagination Rule:** Default to **Keyset (Cursor) Pagination** (`WHERE (created_at, id) < ($1, $2) ORDER BY created_at DESC, id DESC LIMIT 20` with a matching composite index) for all APIs/feeds growing beyond ~10k rows. Reserve `OFFSET` strictly for small admin tables needing arbitrary numbered page jumps; always cap maximum page size.

## 3. Transactions, Isolation Levels & Write Skew Defense

| Isolation Level | Guarantees | Vulnerable To | Defense Pattern |
| :--- | :--- | :--- | :--- |
| **Read Committed** (PostgreSQL default) | No dirty reads | Non-repeatable reads, lost updates, phantoms, write skew | Enforce invariants with DB constraints (`UNIQUE`, `CHECK`, `EXCLUDE`), single-statement atomic SQL (`UPDATE ... SET bal = bal - $1 WHERE id = $2 AND bal >= $1`), or explicit `SELECT ... ORDER BY id FOR UPDATE` (consistent order prevents deadlocks). |
| **Repeatable Read / Snapshot Isolation** (MySQL InnoDB default; MongoDB snapshot) | Stable point-in-time snapshot; Postgres aborts concurrent same-row writes | **Write Skew** (two transactions read shared state, update disjoint rows—e.g., on-call schedules, double bookings) | Lock a shared conflict row (`FOR UPDATE` / shared lock document in MongoDB), add an exclusion constraint, or upgrade per-transaction to `SERIALIZABLE`. |
| **Serializable (PostgreSQL SSI)** | True serializability via predicate tracking | Serialization aborts (`SQLSTATE 40001`; often 5–20% under high contention) | Set per-transaction only; wrap in an **idempotent retry loop** with jittered backoff; keep transactions short (`idle_in_transaction_session_timeout`) to prevent MVCC vacuum bloat. |

## 4. Zero-Downtime Migrations (Expand-Migrate-Contract)

Every schema change during rolling deploys must remain simultaneously compatible with **Release N and Release N+1**:
1. **Expand:** Add nullable columns/tables (or non-volatile constant defaults in Postgres 11+). Set `lock_timeout = '2s'` with retry so DDL never blocks traffic behind a long transaction. Build indexes via `CREATE INDEX CONCURRENTLY` outside a transaction block.
2. **Dual-Write & Batched Backfill:** Deploy code writing both shapes; backfill existing rows in resumable chunks (500–2,000 rows per transaction) in a separate background job—never inside deploy DDL.
3. **Tighten Non-Blockingly:** Run `ADD CONSTRAINT ... NOT VALID` -> `VALIDATE CONSTRAINT` (allows concurrent reads/writes) -> `ALTER COLUMN ... SET NOT NULL` (skips full scan in Postgres 12+) -> drop temporary check constraint, each in separate migrations.
4. **Switch Reads -> Stop Old Writes -> Contract:** Cut reads over behind a feature flag; reconcile zero row drift; drop the old column/table in a **separate later release** after the rollback window closes.

## 5. Scaling, Replication, Sharding & Caching

- **Scale Progression:** (1) Query/index optimization + connection pooling (PgBouncer) -> (2) Vertical scaling -> (3) Read replicas (protect Read-Your-Writes via WAL LSN routing or brief primary-pinning) -> (4) Table partitioning (by time or tenant) -> (5) Caching -> (6) Sharding (last resort; breaks cross-shard ACID/joins; shard by tenant ID or consistent hashing).
- **Caching Topologies:** **Cache-Aside** (default; resilient to cache failure; invalidate on writes), **Write-Through** (fresh reads, higher write latency), **Write-Behind** (high write throughput, **data loss risk** on cache crash).
- **Stampede (Thundering Herd) Mitigation:** Always add **jittered TTLs**, **Singleflight / mutex coalescing** per hot key, or **probabilistic early expiration**. Layer L3 CDN -> L2 Valkey/Redis -> L1 bounded in-process LRU.
