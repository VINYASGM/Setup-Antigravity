# Scalability, Reliability, Constrained Environments & Sustainability

Load this reference during Phase 2 sizing, Phase 4 NFR engineering, or whenever architecting for low-RAM devices, weak networks, low compute, strict budgets, or carbon targets.

## 1. Back-of-Envelope Capacity & Composite Availability Math

- **Throughput & Storage Conversions:**
  - `1 day = 86,400 s (~10^5 s)`; `1 year ~ 3.15 x 10^7 s`.
  - `Avg QPS = Daily Requests / 86,400` (`1M req/day ~ 11.6 QPS`).
  - `Peak QPS = 2–10x Avg QPS` (B2B SaaS ~3–5x; consumer spikes/flash sales ~8–10x).
  - `Annual Storage = Avg Write QPS * Bytes/Record * 3.15e7 * Replication Factor`.
- **SLO Monthly Error Budgets (30 days = 43,200 minutes):**
  - `99.5%` = 216.0 min/mo | `99.9%` = 43.2 min/mo | `99.95%` = 21.6 min/mo | `99.99%` = 4.32 min/mo | `99.999%` = 26 sec/mo.
- **Composite Availability Algebra (Analytical Modeling Under Independent Failure Domains):**
  - **Synchronous Serial Chain:** `A_total = A1 * A2 * ... * An`. Every synchronous microservice hop compounds outage risk (e.g., 5 serial 99.95% services + 5 separate 99.95% DBs drop modeled availability to ~99.49%—breaching a 99.9% SLO).
  - **Independent Parallel Redundancy:** `A_total = 1 - (1 - A1) * (1 - A2)`. Redundancy compounds availability *only* if failure domains are truly independent (separate AZs/power/deploy rings; shared bad configs or DB lock storms break independence).
  - **Architectural Rule:** Keep synchronous critical paths short; decouple non-critical work (email, analytics, enrichment) via async queues and design **graceful degradation** (cached/static fallback) so non-critical failures never bring down core paths.

## 2. Traffic Protection: Load Balancing & Rate Limiting

- **Load Balancing:**
  - **L7 (Application — ALB, Envoy, Nginx):** Default for HTTP/APIs (host/path routing, TLS termination, canary weights, WAF).
  - **L4 (Transport — NLB, Maglev):** High-throughput raw TCP/UDP, DB proxies, or front tier ahead of L7 proxies.
  - **Routing Algorithms:** Round Robin (homogeneous stateless), Least Connections (WebSockets/variable latency), **Power of Two Choices** (pick less-loaded of 2 random hosts—prevents herding under stale metrics), Consistent Hashing with virtual nodes (caches/stateful shards).
  - **Health Probes:** Pair **active checks** (`/ready`) with **passive outlier detection** (ejecting hosts returning 5xx spikes). Never put downstream DB probes in Kubernetes **liveness** checks—a slow DB triggers restart storms; check dependencies in **readiness** only.
- **Rate Limiting (Layered: Edge IP + App User/Tenant/Endpoint):**
  - **Token Bucket (Default):** Permits short legitimate bursts up to bucket capacity `B` while enforcing steady average rate `R`.
  - **Leaky Bucket:** Strictly smooths egress with zero bursts—use to protect fixed-TPS downstreams.
  - **Sliding Window Counter:** O(1) memory (2 counters per key), removes fixed-window 2x boundary bursts—ideal distributed choice via atomic Valkey/Redis Lua script. Return `HTTP 429` + `Retry-After`.

## 3. Observability (OpenTelemetry, RED/USE, SLO Burn Rates)

- **Instrument Day 1 with OpenTelemetry:** Emit correlated **Structured JSON Logs** (carrying `trace_id` and domain IDs, secrets redacted), **Metrics** (**RED**—Rate, Errors, Duration for services; **USE**—Utilization, Saturation, Errors for hosts/DBs), and **Distributed Traces** (tail-sample 100% of errors, 100% of >p99 slow traces, and ~1% normal traffic).
- **Alert on Symptoms, Not Causes:** Page on **Multi-Window SLO Burn Rate** (e.g., 5-min fast burn + 1-hr slow burn) rather than noisy CPU spikes. Exclude `4xx` client errors from server Availability SLIs.

## 4. Constrained Environments & Deployment Simplicity

### A. Low-End Mobile Devices & Low Computational Resources (<=1–2 GB RAM, Android Go Class)
- Name a physical **floor phone** and lock pre-build KPIs (e.g., Android Vitals thresholds: crash rate <1.09%, ANR <0.47%, strict cold-start budget).
- **Memory & CPU Discipline:** Decode images to display dimensions (a 12 MP photo is ~48 MB uncompressed in RAM); serve WebP/AVIF; cap in-memory caches and shed load in `onTrimMemory`; paginate <=20 items; stream large payloads instead of buffering whole JSON blobs; avoid heavy client-side JS hydration on low-CPU phones.
- **Startup & Binary Size:** Ship Android App Bundles + R8/resource shrinking; defer non-first-frame SDKs off the main thread; ship **Baseline Profiles** (reported ~30% faster first-launch execution on slower CPUs via AOT hot paths); honor `ActivityManager.isLowRamDevice()` to scale back visual effects; assume frequent OS process death by backing UI state locally.

### B. Poor / Unreliable Connectivity (2G/3G, Intermittent Links, Metered Data)
- Distinguish **Cache-First** (perf cache only), **Offline-First** (UI reads/writes local SQLite/IndexedDB + durable **Outbox**; server authoritative), and **Local-First** (device replica is primary; CRDTs like Yjs/Automerge or row-sync engines like PowerSync/Zero reconcile without central gatekeeper).
- **Default for business invariants (inventory, invoices, quotas):** **Server-Authoritative, Client-Optimistic Offline-First.**
  - Queue mutations in a local outbox keyed by `(clientID, mutationID)` as the server idempotency key. Keep confirmed base state separate from pending mutations and rebase on cursor-based delta pull.
  - Never rely on client wall clocks for Last-Write-Wins (cheap device clocks drift wildly); use server timestamps or version vectors.
  - **Trust UX & Bandwidth:** Display explicit sync states (`Saved locally`, `Syncing`, `Synced`, `Failed`); never display unconfirmed financial actions as final; honor `Save-Data` header; compress deltas; avoid polling; encrypt/minimize offline PII and wipe on logout.

### C. Budget-Constrained Infrastructure & Deployment Complexity
- Minimize deployable units and operational toil when headcount or budget is tight. A single right-sized VPS ($10–$30/mo) running a containerized Modular Monolith + SQLite WAL + Litestream S3 streaming backups (or one managed Postgres instance) avoids Kubernetes, service-mesh, and multi-cluster costs while maintaining high simplicity and uptime. Use serverless scale-to-zero only when traffic is sparse and cold-start latency is acceptable.

## 5. Sustainability & Energy Efficiency (ISO/IEC 21031:2024 SCI)

Measure and reduce software carbon using the Green Software Foundation **Software Carbon Intensity (SCI)** rate (physical emissions only; excludes offsets):
`SCI = ((E * I) + M) / R`
- `E` (Energy in kWh, multiplied by facility PUE): lower via efficient algorithms, smaller payloads, zero polling, right-sizing, and suspending idle compute.
- `I` (Physical grid carbon intensity in gCO2e/kWh): lower via **carbon-aware region selection and temporal batch shifting** (e.g., shifting flexible batch workloads to low-carbon windows cut SCI by 63% in a published GreenCalculus methodology example without code changes).
- `M` (Amortized embodied hardware emissions `TE * (TiR/EL) * (RR/ToR)`): lower via higher server utilization, autoscaling, and supporting older client devices.
- `R` (Functional unit: per request, per MAU, per job). Sustainability improvements directly reinforce FinOps cost optimization.
