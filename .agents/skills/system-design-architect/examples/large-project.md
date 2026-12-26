# Worked Example (Scenario C — Large Distributed System): PayGrid Multi-Region Commerce & Ledger Platform

## Phase 1–2: Requirements, Constraints & Sizing
- **Context:** 45+ engineers across 6 stream-aligned teams operating a high-throughput fintech checkout & marketplace order platform serving 20M DAU.
- **Hard NFRs:** **99.99% availability** on Checkout & Ledger (4.32 min/mo error budget), p99 checkout <250 ms, strict PCI-DSS & GDPR Art. 17 compliance, 8x–10x flash-sale burst elasticity, asynchronous fulfillment/fraud/analytics pipelines.
- **Quantitative Sizing:**
  - Traffic: 500M req/day = **5,787 avg QPS**; 8x flash-sale peak = **46,296 peak QPS**.
  - Storage: 50M order/ledger/event writes/day x 1.5 KB x 3x replication = **76.5 TB/year** (382.4 TB over 5 years).
- **Disintegration Drivers Justified:** Independent multi-team release cadence (6 teams), PCI-DSS vault blast-radius isolation, extreme checkout/ledger reliability vs. elastic async fulfillment/analytics, and sustained write volume exceeding single-node Postgres ceilings.

## Phase 3: Options Explored & Key ADRs
- **Option 1 (Chosen):** **Domain-Partitioned Core Services + Async Event Backbone** — Keep the synchronous checkout critical path strictly minimal (Edge L7 -> Active-Active Checkout API -> Strictly Serializable Distributed Ledger DB), decoupling Fraud enrichment (bounded timeout + degraded rule fallback), Inventory reservation, Fulfillment Orchestrator (Temporal Saga), Notifications, and Analytics via **Transactional Outbox + Kafka (CDC)**.
  - **Modeled Critical-Path Availability:** Edge (`99.999%`) x Active-Active Checkout (`99.999975%`) x Quorum Multi-Region Ledger (`99.995%`) = **99.99398%** (**2.60 min/mo**—**MEETS 99.99% / 4.32 min SLO** under independent failure domains).
- **Option 2 (Rejected):** Single Modular Monolith (exceeds single-primary write ceiling at 50M writes/day, violates PCI segmentation, blocks 45-engineer independent deployment).
- **Option 3 (Rejected):** 2PC distributed transactions across 8 synchronous microservices (holds cross-service locks, collapses availability below 99.9%, fails under flash-sale contention).
- **Key ADRs (Type 1):**
  - `ADR-0001`: PACELC `PC/EC` Strictly Serializable Ledger (Spanner / CockroachDB) for double-entry money invariants; `PA/EL` eventual consistency for catalog/analytics.
  - `ADR-0002`: Transactional Outbox + Debezium CDC -> Kafka (partitioned by `order_id`, consumer idempotency keys) eliminating dual-write event loss.
  - `ADR-0003`: Orchestrated Fulfillment Saga (Temporal) over Choreography for auditable compensations and explicit timeouts.
  - `ADR-0004`: GDPR PII Segregation + Per-Subject Envelope Encryption (KMS DEK crypto-shredding) keeping plaintext PII out of immutable Kafka streams.
  - `ADR-0005`: Sustainability & FinOps — Right-sized autoscaling + carbon-aware region/time shifting for offline analytics & reconciliation batches (illustrative modeled SCI drops **72.2%**, from `0.01650` to `0.00458` gCO2e/req).

## Phase 4: Distributed Container Architecture
```mermaid
C4Container
  title Container Diagram — PayGrid Commerce Platform
  Person(buyer, "Shopper", "Web / Mobile Client")
  System_Boundary(pg, "PayGrid Multi-Region Platform") {
    Container(edge_gw, "Global Edge & L7 API Gateway", "Cloudflare / Envoy", "WAF, tiered rate limits, OAuth 2.1")
    Container(checkout_svc, "Checkout Service", "Go (Active-Active)", "Idempotent checkout, gRPC to ledger")
    Container(ledger_svc, "Ledger & Payments Service (PCI)", "Go / Rust", "Double-entry ledger, PSP ACL")
    ContainerDb(ledger_db, "Distributed Ledger DB", "Spanner / CockroachDB", "PC/EC strict serializability + outbox")
    ContainerQueue(event_bus, "Event Streaming Backbone", "Apache Kafka", "Partitioned by order_id, CDC outbox")
    Container(saga_orch, "Fulfillment Orchestrator", "Temporal Workers", "Inventory/shipping saga + compensations")
    Container(pii_vault, "PII Identity Vault", "Isolated Service + KMS", "Segregated PII + per-subject DEKs")
    ContainerDb(olap_lake, "Carbon-Aware Analytics Store", "ClickHouse / BigQuery", "Batched telemetry & FinOps/SCI")
  }
  System_Ext(psp, "External PSPs", "Card acquirers + signed webhooks")
  Rel(buyer, edge_gw, "Submits checkout", "HTTPS / HTTP3")
  Rel(edge_gw, checkout_svc, "Routes w/ deadline", "gRPC mTLS")
  Rel(checkout_svc, ledger_svc, "Authorizes charge", "gRPC + Idempotency-Key")
  Rel(ledger_svc, ledger_db, "ACID write + outbox", "SQL")
  Rel(ledger_svc, psp, "Captures payment", "HTTPS + Circuit Breaker")
  Rel(ledger_db, event_bus, "CDC streams outbox", "Async Events")
  Rel(event_bus, saga_orch, "Triggers order fulfillment", "Kafka Consumer Group")
  Rel(event_bus, olap_lake, "Ingests anonymized events", "Batch Stream")
  Rel(checkout_svc, pii_vault, "Resolves opaque subject_id", "gRPC mTLS")
```

### Component Inventory
| Component ID | Type | Responsibility | Resilience & Consistency Model |
| :--- | :--- | :--- | :--- |
| `edge_gw` | Container | Global anycast routing, WAF, sliding-window limits | Fail-open/degraded cache on non-auth reads; 429 shedding |
| `checkout_svc` | Container | Short critical-path coordinator; deadline propagation | Stateless active-active; graceful fallback if fraud scorer >60 ms |
| `ledger_svc` | Container | PCI-scoped money movement & idempotent PSP ACL | Single-layer retry w/ full jitter + 10% retry budget; circuit breaker |
| `ledger_db` | Datastore | Authoritative double-entry ledger & outbox | `PC/EC` strict serializability; multi-region quorum |
| `event_bus` | Queue | Durable decoupled domain event streaming | At-least-once; per-`order_id` partition ordering; DLQ + replay |
| `saga_orch` | Container | Multi-step inventory/shipping orchestration | Compensating transactions; semantic `PENDING` locks |
| `pii_vault` | Container | Isolated GDPR/DPDPA PII store & KMS DEKs | Crypto-shredding + zero plaintext PII in Kafka/OLAP |
| `olap_lake` | Datastore | Reporting, fraud model features, SCI/FinOps telemetry | Eventually consistent; carbon-aware scheduled batch jobs |

## Phase 5–7: Governance, Fitness Functions & Multi-Agent Delivery
- **Multi-Agent Execution:** Use Antigravity `/teamwork` per bounded service repo (6 stream-aligned tracks) with Protobuf/AsyncAPI contracts frozen in a central contract registry (`buf breaking` CI fitness function). Enforce OpenTelemetry distributed tracing, multi-window SLO burn-rate alerts (5-min + 1-hr), and periodic chaos failover tests verifying zero lost ledger writes and zero duplicate charges under network partitions.
