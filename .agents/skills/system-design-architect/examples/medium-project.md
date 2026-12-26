# Worked Example (Scenario B — Medium Multi-Module Project): WorkPulse Multi-Tenant B2B SaaS

## Phase 1–2: Requirements, Constraints & Sizing
- **Context:** Multi-tenant project & billing portal built by 6 engineers (or 4 parallel AI coding agents + 2 human reviewers). Requires OAuth 2.1 + OIDC + RBAC, PostgreSQL persistence, REST API, Stripe billing webhooks, SendGrid email, and Slack notifications.
- **Quantitative Sizing:**
  - Traffic: 50,000 DAU, 1.5M req/day = **17.4 avg QPS**; 5x business-hours peak = **86.8 peak QPS**.
  - Storage: 200k writes/day x 2 KB = **139.2 GB/year raw** (**417.7 GB/year** with 3x primary/standby/backups).
  - Reliability Target: **99.9% SLO** (43.2 min/mo monthly error budget).
- **Modeled Availability Comparison (Independent Failure Domains):** 2 stateless replicas + Multi-AZ Postgres Modular Monolith models at **99.9399%** (26.0 min/mo—**PASS**). A naive 5-microservice synchronous chain with 5 separate DBs drops to **99.4912%** (219.8 min/mo—**BREACHES 99.9% SLO**).

## Phase 3: Options Explored & Key ADRs
- **Option 1 (Chosen):** **Modular Monolith** (5 bounded contexts: `identity`, `workspaces`, `projects`, `billing`, `notifications`) on 2+ stateless containers behind L7 LB + Multi-AZ **PostgreSQL 16** (schema-per-module) + **Valkey/Redis** (sliding-window rate limits, hot cache) + Transactional Outbox worker.
- **Option 2 (Rejected):** 5 independent microservices on Kubernetes (degrades composite availability via sync hops, multiplies operational overhead for 86.8 peak QPS).
- **Option 3 (Rejected):** Unstructured monolith with shared tables (causes file/schema merge collisions across parallel coding agents).
- **Key ADRs (Type 1):** `ADR-0001` Modular Monolith with CI import-boundary fitness checks; `ADR-0002` PostgreSQL schema-per-module + Expand-Contract migrations; `ADR-0003` OAuth 2.1 + PKCE + opaque edge cookies/JWT internal claims + mandatory per-query `tenant_id` BOLA guard; `ADR-0004` HMAC raw-body webhook verification + Transactional Outbox.

## Phase 4: Container & Module Architecture
```mermaid
C4Container
  title Container Diagram — WorkPulse B2B SaaS
  Person(member, "Workspace Member", "Web SPA user")
  System_Boundary(wp, "WorkPulse Platform") {
    Container(edge_lb, "L7 Load Balancer", "Managed ALB", "TLS, routing, WAF")
    Container(web_spa, "Web Frontend", "React / TypeScript", "Multi-tenant UI")
    Container(modulith_api, "WorkPulse Modular Monolith", "Node/TS or Go (2+ replicas)", "5 isolated domain modules + REST API")
    Container(outbox_worker, "Async Outbox Worker", "Background Worker", "Relays outbox events to email/Slack")
    ContainerDb(postgres_db, "Primary PostgreSQL", "PostgreSQL 16 Multi-AZ", "Schema-per-module ACID data + outbox")
    ContainerDb(valkey_cache, "Cache & Rate Limiter", "Valkey / Redis", "Sliding-window limits, sessions, hot cache")
  }
  System_Ext(stripe, "Stripe", "Subscriptions & signed webhooks")
  System_Ext(comms, "SendGrid / Slack", "Transactional email & alerts")
  Rel(member, edge_lb, "Uses", "HTTPS")
  Rel(edge_lb, web_spa, "Serves static assets", "HTTPS")
  Rel(edge_lb, modulith_api, "Routes /v1/* & /webhooks/*", "HTTPS")
  Rel(stripe, edge_lb, "Sends billing events", "HTTPS Signed Webhook")
  Rel(modulith_api, postgres_db, "ACID module schemas", "SQL/TLS")
  Rel(modulith_api, valkey_cache, "Rate limit & cache", "TLS")
  Rel(outbox_worker, postgres_db, "Polls outbox SKIP LOCKED", "SQL/TLS")
  Rel(outbox_worker, comms, "Dispatches notifications", "HTTPS + Jittered Retry")
```

### Component Inventory
| Component ID | Type | Responsibility | Exclusive Data / Isolation |
| :--- | :--- | :--- | :--- |
| `edge_lb` | Container | TLS termination, path routing, IP rate limits | Stateless |
| `web_spa` | Container | WCAG 2.2 AA web client (passkeys/OIDC, accessible errors) | Browser memory only |
| `modulith_api` | Container | Hosts `identity`, `workspaces`, `projects`, `billing`, `notifications` | Stateless; enforces import rules in CI |
| `outbox_worker` | Container | Reliable async dispatch for SendGrid/Slack with DLQ | Reads `outbox_events` with idempotency |
| `postgres_db` | Datastore | Multi-AZ ACID store with 5 schemas (`identity.*` .. `notifications.*`) | Zero cross-schema FKs |
| `valkey_cache` | Datastore | Distributed sliding-window rate limits, hot read cache | Jittered TTLs; non-authoritative |

## Phase 5–6: Parallel Multi-Agent Partitioning (Validated Acyclic DAG)
- **Wave 0 (Sequential Contract-First Commit on `main` — Frozen During Parallel Waves):**
  - Freeze `src/shared/contracts/` (module ports, RFC 9457 error types, OpenAPI 3.1 spec, domain event schemas) and `src/app/bootstrap.ts`.
- **Parallel Lanes (Validated via `validate_architecture.py work-packages`, Peak Parallelism = 2, Max <=4):**
  - **Wave 1 (`WP-01` Identity):** Owns `src/modules/identity/`, `migrations/identity/`, port `3101`, DB schema `test_wp01`.
  - **Wave 2 (`WP-02` Workspaces):** Depends on `WP-01`; owns `src/modules/workspaces/`, port `3102`, DB schema `test_wp02`.
  - **Wave 3 Parallel (`WP-03` Projects & `WP-04` Billing):** Both depend on `WP-01`, `WP-02`; disjoint directories (`src/modules/projects/` vs `src/modules/billing/`), isolated ports `3103`/`3104`, DB schemas `test_wp03`/`test_wp04`.
  - **Wave 4 (`WP-05` Notifications & Outbox Worker):** Depends on `WP-03`, `WP-04`; owns `src/modules/notifications/` and `src/workers/outbox/`.
- **Antigravity Execution Pattern:** Run `/swarm` (or `invoke_subagent` with `Workspace: branch`) for parallel waves, paired with a read-only fresh-context `@verifier` running cross-tenant BOLA tests, import-boundary lint, and full integration tests after every single merge.
