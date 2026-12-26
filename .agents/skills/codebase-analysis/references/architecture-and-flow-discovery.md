<!-- Architecture & Flow Discovery (On-Demand Reference) -->
# Architecture, Dependency, Flow, and Interface Discovery

## 1. Purpose
Uncover how the system actually works—its architectural boundaries, dependency directions, cyclic coupling, end-to-end execution/data flows, and explicit/implicit API contracts—grounded strictly in source code and configs.

## 2. Invocation Conditions
- Preparing for cross-module changes, API evolution, database schema changes, migrations, or security reviews.
- Tracing a specific request, background job, event, or data entity from ingress to persistence and back.

## 3. Inputs, Outputs & Prerequisites
- **Required Inputs:** Repository root; target subsystem, endpoint, event, or domain flow (optional: full-system scope).
- **Expected Outputs:** Architecture Profile (style + enforced vs. violated boundaries), Module/External Dependency Map (noting cycles & coupling hotspots), Step-by-Step Execution/Data Flow Trace (`path:line`), and API/Interface Inventory (HTTP, GraphQL, gRPC, events, internal module ports, DB boundaries).
- **Prerequisites:** `codebase-analysis` findings (or verified stack/entry points). Load `GEMINI.md` and `../../../references/verification-commands.md` (Section 1 boundary tools).

## 4. Execution Procedure
1. **Classify Actual Architecture Style:** Inspect module layout, deployment artifacts (`Dockerfile`, `compose.yaml`, `k8s/`), and import patterns to distinguish layered monolith, modular monolith, vertical slices, hexagonal/ports-and-adapters, event-driven, or microservices. Check existing `docs/adr/` and note any drift between documented and actual architecture.
2. **Map Internal & External Dependencies:** Inspect manifests, DI/IoC wiring, and import graphs (running existing `dependency-cruiser`, `import-linter`, `ArchUnit`, `Packwerk`, `go mod graph`, or `cargo tree` when available). Identify circular dependencies, high fan-in shared hubs, and external backing services (DBs, caches, queues, third-party APIs).
3. **Trace Execution & Data Flow:** Starting from verified entry points (route/controller, CLI command, queue consumer, UI action), follow control flow and state mutations hop by hop: Ingress -> Auth/Middleware -> Validation -> Domain/Service Logic -> Persistence/External I/O -> Serialization/Response/Side Effects. Record exact `file:line` transitions, transaction boundaries, and async handoffs.
4. **Inventory APIs & Internal Interfaces:** Catalog all exposed and consumed boundaries: REST routes (methods, auth, schemas, error shapes), GraphQL schemas/resolvers, gRPC `.proto` services, async topics/webhooks, CLI flags, exported library types, and DB table ownership. Flag undocumented or "shadow" endpoints lacking specs.
5. **Identify Blast Radius & Fragile Seams:** Highlight tight coupling, shared mutable state, implicit conventions (reflection, monkey-patching, global singletons), and contracts consumed by external clients.

## 5. Decision-Making Rules
- **IF** documented architecture (`README.md`/`docs/`) disagrees with code -> report code as actual state and flag documentation drift explicitly.
- **IF** tracing an entire large repository -> focus deep execution traces on the 2–5 critical paths relevant to the task rather than enumerating every trivial CRUD handler.
- **IF** cyclic dependencies or layer bypasses exist (e.g., controllers querying DB directly) -> document them as factual constraints without spontaneously refactoring.

## 6. Safety Constraints & Failure Handling
- **Safety Constraints:** Strictly read-only. Never infer runtime wiring from naming alone—verify router registration, DI bindings, and middleware ordering in code. Obey `GEMINI.md`.
- **Failure Handling:** Where dynamic dispatch, reflection, or runtime config obscures static call paths, label the hop `INFERRED — dynamic dispatch` and specify the runtime evidence needed to confirm it. Cap retries at 3.

## 7. Validation & Completion Criteria
- **Validation Criteria:** Every traced hop, dependency edge, and discovered interface cites `file:line`.
- **Completion Criteria:** Engineers and downstream skills know exact module boundaries, blast radius, and public/internal contracts that must be preserved.

## 8. Reporting Format
Standard Skill Execution Report (`../../../references/structured-output-schemas.md`) with: Architecture Summary, Dependency & Cycle Table, Traced Execution Flow(s) (`Hop | Component | File:Line | State/Side Effect`), and API/Interface Inventory Table.

## 9. Related Skills & Non-Use Conditions
- **Related Skills:** Depends on `codebase-analysis`; feeds `backend-and-api-development`, `database-development`, `security-review`, `simplify`, `documentation`, and `migration-and-deprecation`.
- **Do NOT Use When:** Only basic folder/stack discovery is needed (`codebase-analysis`), or when actively diagnosing a specific bug (`debug` / `boundary-debugging`).
