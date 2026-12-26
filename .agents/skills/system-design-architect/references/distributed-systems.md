# Distributed Systems Architecture & Resilience Engineering

Load this reference when the design involves network-separated services, replicated databases, asynchronous brokers, or multi-region topologies. Default rule: **never distribute what can operate reliably within one process and one ACID database.**

## 1. CAP, PACELC & Consistency Models

- **CAP Realism:** Network partitions (P) are inevitable; "CA" does not exist in distributed networked systems. CAP forces a choice between **Linearizability (C)** and **Total Availability (A)** *only during a partition*.
- **PACELC (Abadi):** Captures the continuous trade-off during normal operation: *If Partition (P), choose Availability (A) vs. Consistency (C); **Else (E)**, choose **Latency (L)** vs. **Consistency (C)**.*
  - `PC/EC` (consistency always, pays coordination latency): Google Spanner, CockroachDB, etcd, ZooKeeper, synchronous single-primary PostgreSQL.
  - `PA/EL` (low latency & availability, eventual convergence): Cassandra, DynamoDB default (tunable per operation), Riak.
  - Tunable / Hybrid: Cosmos DB (5 selectable consistency levels), MongoDB (configurable read/write concerns).
- **Consistency Hierarchy (Strongest -> Weakest):**
  1. **Strict Serializability (External Consistency):** Serializable multi-object transactions ordered consistently with real wall-clock time (e.g., Spanner TrueTime commit-wait).
  2. **Linearizability:** Single-object real-time recency—once a write completes, every subsequent read observes that value or newer (requires leader/quorum round trip).
  3. **Sequential Consistency:** Single agreed global order honoring each client's program order, without real-time wall-clock ordering.
  4. **Causal Consistency:** Preserves happened-before dependencies (e.g., a reply never appears before its parent comment); strongest model achievable while remaining available under partition.
  5. **Eventual Consistency:** Replicas converge once updates cease; no ordering or recency promise in between.
- **Precision Shortcut:** Do not conflate ACID *Serializability* (multi-object transaction isolation) with distributed *Linearizability* (single-object recency). Most user-visible staleness bugs ("updated profile, reloaded old data") are solved cheaply via **Session Guarantees**—**Read-Your-Writes** and **Monotonic Reads** using short primary-pinning or Postgres WAL LSN / Kafka offset tracking—without paying global linearizability on every read.

## 2. Distributed Transactions, Sagas & Transactional Outbox

- **Avoid 2PC across heterogeneous microservices/brokers:** Two-phase commit holds cross-service locks and blocks on coordinator failure. First verify whether services were over-split; consolidate if ACID atomicity is essential.
- **Transactional Outbox (Mandatory for DB + Event Publish):** Never perform a raw dual-write (DB commit followed by broker publish)—crashes between steps lose or orphan events. Write domain state + an `outbox_events` row inside the **same local ACID transaction**; a background relay or CDC log tailer (e.g., Debezium) publishes to the broker and marks dispatched. Guarantees **at-least-once** delivery.
- **Saga Pattern:** Replaces distributed ACID with sequential local transactions paired with **compensating transactions** run in reverse on failure (refund payment, release inventory). Sagas provide eventual atomicity but **no isolation**—intermediate states are visible, requiring explicit `PENDING` / `COMPENSATING` state machines (semantic locks).
  - **Choreography:** Reactive event chain with no central controller. Fit only for simple 2–3 step linear flows; becomes fragile and cyclic as branches grow.
  - **Orchestration:** Central state machine (e.g., Temporal) explicitly driving commands, timeouts, and compensations. Preferred for >3 steps or complex failure recovery.

## 3. Messaging & Streaming Broker Selection

| Broker / Pattern | Model | Ordering Guarantee | Retention | Best Fit |
| :--- | :--- | :--- | :--- | :--- |
| **PostgreSQL `SKIP LOCKED` / Redis Streams** | Lightweight queue / log | Per queue / stream | Until processed / configurable | Small-to-medium apps avoiding an extra broker cluster. |
| **AWS SQS / Cloud Tasks** | Managed point-to-point queue | Best-effort (Standard) or per MessageGroupId (FIFO) | Up to 14 days (SQS) | Low-ops background jobs, webhook queues, serverless fan-out. |
| **RabbitMQ** | AMQP smart broker, complex routing | Per queue (single consumer) | Until acknowledged | Complex topic/header routing, priority task queues. |
| **Apache Kafka / Redpanda** | Distributed append-only log (Pub/Sub + Stream) | Strictly per partition key | Days/weeks/compacted | High-throughput event streaming, multi-consumer replay, CDC. |
| **NATS (+ JetStream)** | Ultra-low-latency pub/sub (+ optional persistence) | Per subject/stream | Ephemeral (core) or persistent | Internal microservice control planes, low-latency telemetry. |

**Delivery Rules:** Design every consumer for **at-least-once** delivery using a durable **idempotency store** (deduplicating `event_id` inside the consumer's local transaction). Route causally ordered entities using a stable partition key (e.g., `order_id`). Always attach a **Dead-Letter Queue (DLQ)** with poison-pill alerting and replay tooling.

## 4. Resilience: Timeouts, Retries, Budgets, Circuit Breakers, Discovery & Locks

1. **Timeouts & Deadline Propagation:** Set explicit *connect* and *request* timeouts on every remote and cross-process call (baseline near downstream p99.9 plus network overhead). Propagate an absolute **deadline** downstream so servers discard work whose caller already timed out.
2. **Idempotency Before Retrying:** Never auto-retry non-idempotent writes (`POST /charge`) without an immutable client-generated `Idempotency-Key`. Never retry permanent `4xx` errors (except `429` honoring `Retry-After` and `408`).
3. **Capped Exponential Backoff + Full Jitter (AWS Builders' Library):** Unjittered exponential backoff still triggers synchronized retry bursts. Default formula: `sleep = random(0, min(cap, base * 2^attempt))`; cap attempts at 3–5.
4. **Retry Budgets & Single-Layer Retries:** Enforce a client retry budget (e.g., <=10–20% of in-flight traffic) to prevent retry storms from amplifying outage load. Retry at **one layer only** (typically the edge caller); interior hops should fail fast to avoid multiplicative load (`3^4 = 81x`).
5. **Circuit Breakers, Bulkheads & Load Shedding:** Retries handle transient blips; **Circuit Breakers** fail fast during sustained outages with degraded/cached responses. **Bulkheads** isolate thread/connection pools per dependency to contain blast radius. **Load shedding** rejects excess low-priority requests (`503`/`429`) before queues exceed client deadlines.
6. **Service Discovery & Service Mesh Overhead:** Prefer platform-native DNS discovery (Kubernetes Services / cloud internal DNS) before operating standalone registries (Consul, Eureka). Adopt a sidecar **Service Mesh** (Envoy/Istio) only when multi-team microservice fleets genuinely require uniform mTLS, outlier detection, and traffic policies—never pay sidecar CPU/memory/ops overhead for <5–10 services.
7. **Distributed Locking & Fencing Tokens (Kleppmann Critique):** Never rely on lease-based locks alone (including Redis Redlock) for correctness-critical mutual exclusion—long GC pauses or clock skew can expire a lease while Client A continues writing. When mutual exclusion is required for *safety* (not merely efficiency), issue a **monotonically increasing fencing token** from a consensus store (ZooKeeper `zxid`, etcd revision, or DB sequence) and require the storage resource to reject any write with a token older than the highest accepted token.
