# Architecture Decision-Making, Trade-Offs & Evolutionary Governance

Load this reference during Phase 3 (Explore Architectures), technology selection, Build-vs-Buy evaluations, and ADR authoring.

## 1. Laws of Architectural Trade-Offs

- **First Law (Richards & Ford):** Everything in software architecture is a trade-off. If a choice appears free of trade-offs, you have not yet uncovered them.
- **Second Law:** *Why* matters more than *how*—source code records how; ADRs preserve why.
- **Minimal Driving Characteristics:** Never optimize for a dozen quality attributes at once. Commit explicitly to the **top 3–4 driving characteristics** (e.g., Offline Reliability, Low Budget, Maintainability) and state what you consciously trade away.

## 2. Reversibility Triage (Type 1 vs. Type 2 Doors)

Match architectural deliberation cost to the cost of reversing a mistake:

| Door Type | Characteristics | Examples | Required Architectural Rigor |
| :--- | :--- | :--- | :--- |
| **Type 1 (One-Way Door)** | Costly, slow, or contractually/organizationally hard to reverse once live. | Primary database paradigm, public API contract, multi-tenant data isolation model, monolith vs. microservices split, identity architecture. | Slow down; analyze 2–3 serious alternatives; apply ATAM sensitivity/trade-off checks; prototype unknowns; author **Full MADR 4.0 ADR** with dissent & validation plan. |
| **Type 2 (Two-Way Door)** | Reversible within days with localized blast radius and modest cost. | Internal HTTP router library, logging library, cache TTL, ORM vs. SQL query builder inside one module. | Decide quickly at ~70% information; name one owner; log a brief **Minimal ADR / Y-Statement** with a review date. |

**Shrinking One-Way Doors:** Convert Type 1 commitments into reversible Type 2 steps by isolating external vendors behind an Anti-Corruption Layer, gating cutovers with feature flags, or starting as a Modular Monolith before extracting services.

## 3. Mandatory 7-Point Decision Framework & MADR 4.0

Every major architectural recommendation must document:
1. **Problem Solved:** Concrete functional/NFR force and affected scope.
2. **Why Appropriate:** Direct alignment with top driving characteristics and constraints.
3. **Alternatives Considered:** >=2 viable options at the *same* level of abstraction (no strawmen).
4. **Why Alternatives Were Rejected:** Concrete disqualifiers or inferior trade-offs.
5. **Trade-Offs Introduced:** Positive, neutral, and negative consequences explicitly accepted.
6. **What Could Go Wrong (Failure Modes):** Operational, scaling, security, or team risks + mitigations.
7. **Validation Method:** Objective benchmark, chaos test, spike, CI fitness check, or 30-day SLO review.

**Y-Statement Header (Top of Every ADR):**
> *In the context of [component / use case], facing [primary NFR / constraint], we decided for [chosen option] and neglected [rejected options], to achieve [primary benefit], accepting [key downside].*

**ADR Lifecycle:** Accepted ADRs are **immutable**—store in `docs/decisions/NNNN-slug.md`. When reality shifts, write a new ADR and update the prior record's status to `superseded by ADR-NNNN`.

## 4. Lightweight ATAM, Build vs. Buy & Technology Selection

- **ATAM Risk Discovery:** Express top quality goals as concrete **Quality Attribute Scenarios** (`Stimulus -> Response -> Measurable Target`), then flag:
  - **Sensitivity Points:** Single decisions strongly governing one quality attribute (e.g., JWT TTL governs revocation exposure).
  - **Tradeoff Points:** Decisions moving >=2 attributes in opposing directions (e.g., synchronous multi-region replication improves RPO durability while increasing write latency).
- **Build vs. Buy (DDD Subdomain Matrix):**
  - **Core Subdomain** (high differentiation + complexity) -> **Build in-house**.
  - **Supporting Subdomain** (medium differentiation) -> **Buy + customize** or lightweight in-house build.
  - **Generic Subdomain** (low differentiation: auth, billing, email, telemetry) -> **Buy / managed service** behind a thin adapter unless extreme unit-economics or compliance require building.
- **Portfolio Discipline (Default / Trial / Retire):** Limit any technology class (DB, queue, language, frontend framework) to three slots: one **Sensible Default**, one time-boxed **Trial**, and legacy tech marked **Retire**. Reject Resume-Driven Development.

## 5. Technical Debt & Evolutionary Fitness Functions

- **Fowler's Technical Debt Quadrant:** Separate *Prudent-Deliberate* ("ship now to learn, refactor next"), *Prudent-Inadvertent* ("now we know the better design"), *Reckless-Deliberate* ("skip design entirely"), and *Reckless-Inadvertent* ("what is layering?"). Weigh the **Design Payoff Line** (often weeks, not months) alongside **Sacrificial Architecture** (Jeff Dean: design for ~10x growth; plan to redesign before ~100x).
- **Architectural Fitness Functions:** Automated, objective verifications protecting architectural characteristics across increments. Categorize by **Atomic vs. Holistic**, **Triggered (CI) vs. Continual (Prod)**, and **Static vs. Dynamic**.
- **High-Leverage Starter Set (Keep to 3–6 Active Functions):**
  1. Module import-boundary linter (ESLint `no-restricted-imports`, ArchUnit, Packwerk, `depguard`).
  2. API / event schema backward-compatibility check (OpenAPI diff / Buf breaking).
  3. Zero-downtime migration linter (`strong_migrations` / `squawk`) blocking unsafe DDL locks.
  4. Automated cross-tenant BOLA security test suite in CI.
  5. Continual production SLO burn-rate & p99 latency alerts.
