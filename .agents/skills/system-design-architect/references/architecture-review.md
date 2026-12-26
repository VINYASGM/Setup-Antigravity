# Brownfield Architecture Review & Modernization Auditing

Load this reference whenever auditing an existing repository, diagnosing structural debt, or planning legacy modernization. **Cardinal Rule:** Never recommend a big-bang rewrite when targeted refactoring, Branch by Abstraction, or Strangler Fig achieves the goal with lower business risk.

## 1. Six-Step Brownfield Reconstruction Protocol

1. **System Inventory & Entrypoints:** Inspect manifests (`package.json`, `pyproject.toml`, `go.mod`, `Dockerfile`, IaC, CI pipelines) and trace real runtime entrypoints (routes, workers, cron jobs, DB migrations) to verify what *actually* executes—never trust stale docs alone.
2. **Reconstruct As-Is C4 Context & Container Diagrams:** Map deployable containers, data stores, queues, third-party APIs, and hidden shared databases or caches.
3. **Map Internal Dependency Graph & Coupling:** Detect circular imports, god modules (high `Ca` + high `Ce`), ORM/framework leakage into domain rules, and dynamic connascence across boundaries.
4. **Behavioral Code Analysis (Git Forensics — Tornhill Method):** Static complexity alone misleads—complex code that never changes is low-interest debt. Inspect recent Git history (e.g., last 6–12 months) for:
   - **Hotspots (High Churn x High Complexity):** Typically 2–6% of files attract 20–70% of development activity. Target refactoring strictly at unhealthy hotspots.
   - **Temporal (Change) Coupling:** Files repeatedly committed together despite lacking explicit imports expose hidden duplication, leaky abstractions, or misplaced boundaries.
   - **Knowledge / Bus-Factor Risk:** Empirical analysis (Borg, Tornhill & Mones 2023) shows marginal/non-primary authors spend 45% more time on small tasks and 93% more time on large tasks in unhealthy code (with overall completion times up to 10x slower than healthy code); prioritize unhealthy hotspots with low truck factor.
5. **Cross-Pillar Operational & Risk Sweep:** Audit reliability (missing timeouts/retries/idempotency, SPOFs), database health (missing indexes, `OFFSET` on large tables, unsafe migrations, write skew), security (BOLA/tenant leaks, auth gaps, secrets, API9 zombie endpoints), and cost/latency bottlenecks.
6. **Classify Every Finding Using the 4-Tier Triage Rubric.**

## 2. Mandatory 4-Tier Finding Classification Rubric

Assign every audit finding to exactly one tier so teams invest in real structural risk instead of stylistic debates:

| Tier | Definition | Required Action | Example |
| :--- | :--- | :--- | :--- |
| **1. Actual Architectural Problem** | Active flaw violating core invariants, security, SLOs, or severely dragging active hotspot velocity. | **Fix now / immediate roadmap** with concrete remediation spec. | Missing tenant check on `/invoices/:id` (BOLA); synchronous 5-service chain breaching 99.9% SLO; dual-write without outbox dropping paid orders. |
| **2. Potential Future Problem** | Safe at current traffic/team size, but hits a predictable cliff at a measurable threshold. | **Monitor with explicit tripwire metric**; defer rework until tripwire nears. | Single Postgres primary at 18% CPU (tripwire: >65% sustained write CPU); `OFFSET` on 2k-row admin table (tripwire: >10k–20k rows). |
| **3. Acceptable Trade-Off** | Deliberate pragmatic compromise appropriate to current stage, budget, or team size. | **Document as-is; do not "fix."** | Single-VPS SQLite WAL for a 2-dev internal app; lightweight CRUD without Hexagonal ports in a supporting module. |
| **4. Subjective Preference** | Stylistic preference lacking measurable architectural impact. | **Explicitly exclude from action items.** | Switching working REST to GraphQL for a single web client; rewriting working Go into Rust; renaming folders from `services/` to `usecases/`. |

## 3. Modernization Strategy Matrix (Refactor vs. Strangler Fig vs. Rewrite)

| Strategy | Choose When | Safeguards Against Known Failure Modes |
| :--- | :--- | :--- |
| **Targeted In-Place Refactor** | Overall architecture still fits; pain concentrates in a few high-churn hotspots; tests exist or seams can be added. | Ignore cold stable files with zero churn. Add characterization tests around seams before refactoring hotspot logic. |
| **Branch by Abstraction** | Replacing an internal shared dependency (ORM, auth client, API client, state store) used across many callers without a long-lived Git branch. | Create a narrow seam interface -> route callers onto seam -> build new impl behind feature toggle -> cut over -> **delete legacy impl and flag**. |
| **Strangler Fig** | Large, business-critical legacy system cannot be cut over safely in one shot and traffic can be intercepted behind a façade/proxy/router. | Repeat **Transform -> Coexist -> Eliminate**. Guard against: (1) façade accumulating business logic, (2) adding new features to legacy, (3) permanent dual-write sync without retirement date, (4) stalling at 80% completion. |
| **Full Rewrite** | **Valid only when:** system is small/simple (rebuildable in weeks), business scope is frozen, or legacy host/platform is end-of-life and cannot coexist. | Big-bang rewrites on active large systems miss years of undocumented bug fixes and risk catastrophic launch-day cutover failure. |
