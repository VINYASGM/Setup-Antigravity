# System Architecture Document: <System Name>

- **Status:** Draft | In Review | Approved
- **Version:** 1.0 | **Date:** YYYY-MM-DD | **Owner:** <Architect / Lead>
- **Related ADRs:** `docs/decisions/0001-...md`

## 1. Executive Summary & Architectural Drivers
- **Problem Statement:** <2–3 sentences defining the business objective.>
- **Top 3–4 Driving Quality Attributes:** (e.g., 1. Offline Resilience, 2. Budget <=$X/mo, 3. 99.9% Availability, 4. Parallel Team Autonomy)
- **Facts vs. Constraints vs. Assumptions:**
  - **Established Facts:** <Verified inputs from user/repo>
  - **Inferred Constraints:** <Derived technical/budget/regulatory bounds>
  - **Open Assumptions (Must Validate):** <Explicitly labeled assumptions>

## 2. Quantitative Capacity & NFR Targets
| Metric | Current / Launch | 12-Month Target | Architectural Implication |
| :--- | :--- | :--- | :--- |
| Daily Requests / Avg & Peak QPS | | | |
| Storage Growth (Raw & Replicated) | | | |
| Availability SLO & Monthly Error Budget | | | |
| Latency Budget (p50 / p95 / p99) | | | |
| Client/Device & Network Floor | | | |
| Infrastructure Budget Ceiling | | | |

## 3. System Context (C4 Level 1)
```mermaid
C4Context
  title System Context Diagram — <System Name>
  Person(user, "<Primary User>", "<Goal>")
  System(sys, "<System Name>", "<Core capability>")
  System_Ext(ext1, "<External System>", "<Purpose>")
  Rel(user, sys, "<Interaction>", "HTTPS")
  Rel(sys, ext1, "<Integration>", "HTTPS/Webhook")
```

## 4. Container Architecture (C4 Level 2) & Component Inventory
> **Parity Rule:** Every structural ID in the Mermaid diagram below must appear verbatim in the `Component ID` column of the table. Run `python3 scripts/validate_architecture.py parity <this-file>`.

```mermaid
C4Container
  title Container Diagram — <System Name>
  Person(user, "<User>", "<Role>")
  System_Boundary(b1, "<System Name>") {
    Container(web_app, "Web/Mobile Client", "<Tech>", "<Role>")
    Container(api_app, "Core API Application", "<Tech>", "<Role>")
    ContainerDb(primary_db, "Primary Database", "<Tech>", "<Role>")
  }
  Rel(user, web_app, "Uses", "HTTPS")
  Rel(web_app, api_app, "Calls", "REST/JSON")
  Rel(api_app, primary_db, "Reads/Writes", "SQL/TLS")
```

### Component Inventory
| Component ID | Type | Technology | Primary Responsibility | Data Owned | Scaling Strategy |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `web_app` | Container | | | Local UI/cache state | Static CDN |
| `api_app` | Container | | | None (stateless) | Horizontal replicas |
| `primary_db` | Datastore | | | Authoritative schemas | Vertical -> Read replicas |

## 5. Critical Data Flows & Component Interactions
```mermaid
sequenceDiagram
  autonumber
  participant C as web_app
  participant A as api_app
  participant D as primary_db
  C->>A: POST /v1/resource (Idempotency-Key)
  A->>D: BEGIN; INSERT state + outbox; COMMIT
  A-->>C: 201 Created (RFC 9457 on error)
```

## 6. Security, Privacy & Accessibility Controls
- **Trust Boundaries & STRIDE Highlights:** <Top threats & mitigations>
- **AuthN / AuthZ:** <OAuth 2.1 + PKCE / Session / RBAC/ABAC/ReBAC + BOLA enforcement>
- **Privacy & Compliance:** <PII classification, retention, erasure strategy>
- **Accessibility (WCAG 2.2 AA):** <SC 3.3.8 auth, SC 2.2.1 timeouts, field-keyed errors>

## 7. Deployment Topology, Reliability & Error Strategy
- **Environments & Deployment Strategy:** <VPS/Container/Cloud region, AZs, rolling/blue-green>
- **Resilience & Graceful Degradation:** <Timeouts, jittered retries, circuit breakers, fallbacks>
- **Observability & SLO Alerts:** <OTel traces/metrics/logs, RED/USE, multi-window burn-rate alerts>
- **Sustainability / Cost Controls:** <Right-sizing, autoscaling, SCI / data retention>

## 8. Risks, Trade-Offs & Evolution Path
- **Sensitivity & Trade-Off Points:** <Key ATAM findings>
- **Next-Order Evolution Triggers:** <Concrete metric thresholds triggering future splits/upgrades>
