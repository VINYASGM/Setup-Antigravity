# System Design Methodology: Requirements to Implementation-Ready Specs

Load this reference during Phase 4 (Design) and Phase 5 (Specify) to bridge high-level decomposition cleanly down to low-level implementation contracts.

## 1. HLD -> LLD Transition Discipline

| Design Layer | Primary Questions Answered | Mandatory Outputs |
| :--- | :--- | :--- |
| **High-Level Design (HLD)** | What runs where? How do runtime containers communicate? Where does data live? How does it scale, survive failure, and enforce trust boundaries? | C4 Context + C4 Container diagrams, Component Inventory table, Data Flow & Sequence diagrams, Deployment topology, NFR budgets, Security/STRIDE controls. |
| **Low-Level Design (LLD)** | What are the exact module boundaries, classes/interfaces, object relationships, design patterns, data structures, state machines, DB tables/indexes, error contracts, and test obligations? | C4 Component diagram (for complex containers), Directory/Module ownership map, Typed Interface/API contracts, SQL/Schema DDL, State & Error handling specs, Acceptance & Test plans. |

**Progressive Zoom Rule:** Never mix abstraction levels in one diagram (e.g., do not put SQL columns inside a C4 System Context diagram). C4 Level 1 (Context) and Level 2 (Container) are mandatory for every system; add Level 3 (Component) for complex containers; omit manual Level 4 (UML Class) diagrams unless specifying a genuinely subtle algorithm or state machine—IDEs generate class graphs directly from code.

## 2. Mermaid Diagramming & Strict Parity Standards

Antigravity's Artifact Viewer renders Mermaid natively across App, Mobile, and CLI. Follow these rules on every diagram:
1. **Standard Directives:** Use `C4Context`, `C4Container`, `C4Component` (or `flowchart LR` / `flowchart TB` for deployment/data flows), `sequenceDiagram` for runtime interactions, `erDiagram` for data models, and `stateDiagram-v2` for lifecycle/saga state machines.
2. **Complexity Cap:** Keep <=15–20 elements per diagram. Split dense topologies into focused views (e.g., Write/Ingestion Path vs. Query Path).
3. **Explicit Tech & Protocols:** Name the runtime/technology inside every container box (e.g., `"API Monolith", "Go / Echo"`) and specify protocol + sync/async mode on every arrow (e.g., `"HTTPS / REST JSON"`, `"Async Event / Kafka"`).
4. **Canonical ID Parity (Machine-Verified):** Every structural ID declared in `Container*`, `Component*`, or `flowchart` nodes must match the exact `Component ID` column in the document's **Component Inventory** table. Verify via `python3 scripts/validate_architecture.py parity <doc.md>`.
5. **No Circular Component Arrows:** Bidirectional dependency arrows between two components signal circular coupling—break cycles with Dependency Inversion or domain events before locking specs.

## 3. Low-Level Design Checklist (Implementation Readiness Gate)

Before handing off to Coding or Parallel Development skills, specify every low-level seam explicitly:
- **Classes, Interfaces & Object Relationships:** Favor **composition over inheritance**; separate immutable domain Value Objects from stateful Entities/Aggregates; define narrow interfaces only at substitutable boundaries (ports, adapters, strategy variants).
- **Tactical Design Patterns (Apply by Force, Not Habit):** Use **Repository** for persistence isolation, **Adapter / ACL** for external APIs, **Strategy** when >=2 concrete policy variants exist, **State** for strict workflow lifecycles, **Outbox / Circuit Breaker** for resilient I/O. Avoid speculative Factory/Visitor hierarchies.
- **Data Structures & Algorithms:** State explicit complexity bounds and memory limits for non-trivial paths (bounded LRU cache capacity, streaming vs. full-buffer parsing, batch chunk sizes, compound cursor tie-breaker ordering).
- **Units & Canonical Types:** Represent money in integer minor units + ISO-4217 currency code (never IEEE-754 floats); store timestamps in UTC ISO-8601 / epoch ms; validate string lengths and enum closed sets at ingress.
- **State Management:** Draw an explicit finite state machine for orders, payments, jobs, or offline sync queues; list legal transitions and reject invalid transitions with `409 Conflict`.
- **Error Handling Taxonomy:** Classify every failure into **Transient/Retriable** (network timeout, `429`, `503`, `SQLSTATE 40001`), **Permanent/Client** (`400`, `404`, `409`, `422`), or **Fatal/Invariant Bug** (`500`). Never swallow errors or collapse all failures into `500`.
- **Testability by Design:** Inject non-deterministic boundaries (clock, ID generator, HTTP client, DB repository) so core domain rules run fast deterministic unit tests, paired with real containerized DB/contract integration tests at the outer seams.
