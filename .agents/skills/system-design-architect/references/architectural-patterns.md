# Architectural Styles & Pattern Selection Guide

Load this reference during Phase 3 (Explore Architectures). Architectural styles describe structural forces, not mutually exclusive silos—mature systems routinely pair an outer deployment style (e.g., Modular Monolith) with tailored inner module styles (Hexagonal inside a complex Core module, Vertical Slice CRUD inside Supporting modules).

## 1. Deployment & System-Level Architectural Styles

| Style | Best Fit (Sweet Spot) | Key Limitations & Failure Modes | When It Becomes Unnecessary Complication |
| :--- | :--- | :--- | :--- |
| **Simple Monolith / Layered (N-Tier)** | MVPs, small apps, teams of 1–10 devs, CRUD-heavy internal tools, tight infrastructure budgets. | "Sinkhole" passthrough layers; erodes into Big Ball of Mud without module boundaries; scales as one deployable unit. | Over-layering trivial CRUD into 5+ ceremonial tiers with redundant pass-through DTOs. |
| **Modular Monolith** | Default choice for most greenfield & medium systems (5–50 devs); multi-domain apps needing ACID transactions + fast evolution. | Logical boundaries lack network enforcement—requires CI import rules (ArchUnit/ESLint/Packwerk) and schema-per-module discipline. | Unnecessary scaffolding for a tiny single-purpose webhook receiver or throwaway script. |
| **Microservices** | Large orgs (50+ devs) needing independent team release cadences, heterogeneous scaling/PCI isolation, and proven domain boundaries. | Distributed systems tax: network latency, partial failures, saga complexity, serial availability degradation across sync hops, "Distributed Monolith" trap. | **Top Overengineering Trap:** Greenfield MVPs, small teams (<15 devs), fuzzy boundaries, or workloads well served by one Postgres + stateless replicas. |
| **Event-Driven (EDA — Broker vs. Mediator)** | High-throughput async pipelines, decoupled fan-out notifications, audit/analytics ingestion, burst load leveling. | Eventual consistency, implicit emergent workflows (Broker), out-of-order events, schema evolution, distributed debugging difficulty. | Using Kafka/EDA for synchronous request-response CRUD where the caller must wait immediately for the result. |
| **Service-Oriented (SOA / Enterprise Bus)** | Integrating heterogeneous legacy enterprise platforms needing centralized canonical orchestration. | Central ESB becomes a scalability bottleneck, single point of failure, and governance drag. | Generally superseded in greenfield systems by modular monoliths, lightweight domain services, and REST/gRPC APIs. |
| **Component-Based Architecture** | Desktop apps, modular UI design systems, embedded/SDK ecosystems built from encapsulated, replaceable, versioned components. | Component version conflicts, cross-component state coordination, boundary verbosity if sliced too finely. | Splitting tightly coupled internal helper code into separately versioned packages with high release friction. |
| **Microkernel (Plugin-Based)** | Extensible product platforms, IDEs, browsers, rule/tax engines, multi-tenant customization points. | Plugin API versioning, sandboxing/security isolation, dependency clashes, hook overhead. | Building a dynamic plugin registry when only 2–3 static internal strategy variants exist. |
| **Serverless (FaaS)** | Spiky, event-triggered stateless tasks (thumbnailing, webhook ingestion, scheduled ETL) benefitting from scale-to-zero economics. | Cold starts, runtime execution limits, distributed state sprawl, cost inversion under steady high load. | Latency-sensitive stateful backends or predictable high-QPS services where containers/VMs are cheaper and simpler. |

## 2. Internal Module Styles: Clean vs. Hexagonal vs. Onion vs. Vertical Slice

- **Clean / Hexagonal (Ports & Adapters) / Onion Architecture:** All three enforce the **Dependency Rule**—source dependencies point inward toward domain logic, isolating business policy from frameworks, databases, and UI.
  - **Use when:** Business rules are complex, long-lived, driven by multiple entry points (HTTP, CLI, worker), or require fast deterministic unit tests without databases.
  - **Pragmatic Guardrails (Avoid Ceremony):**
    1. Do *not* create single-implementation "Input Port" interfaces between Controllers and Use Cases unless runtime swapping is genuinely needed.
    2. Do *not* wrap internal pure helpers in interfaces—define outbound ports only at substitutable I/O seams (repositories, external gateways, clocks, brokers).
    3. Skip 3x identical DTO mapping layers on pure CRUD endpoints; unnecessary indirection inflates code ~3x with zero domain protection.
- **Vertical Slice Architecture:** Organizes code by feature/use case (e.g., `features/create-invoice/`) rather than horizontal technical folders (`controllers/`, `services/`, `repositories/`). Each slice picks only the internal rigor its complexity warrants—ideal inside a Modular Monolith.

## 3. Event-Driven Precision (Fowler's 4 Patterns + Richards's 2 Topologies)

Always specify *which* event pattern is intended:
1. **Event Notification:** Thin signal (`orderId` changed); consumer queries upstream if details are needed. Low payload coupling, creates callback load.
2. **Event-Carried State Transfer (ECST):** Event carries full required state so consumers cache locally without calling back. Higher availability; consumer manages local copy staleness.
3. **Event Sourcing:** Append-only event log *is* the primary store; state is reconstructed by replay. Use **only** when immutable auditability, temporal replay, or ledger semantics are core drivers—high overhead for schema evolution and GDPR erasure.
4. **CQRS:** Separate write model from optimized read projections. Use **only** when read and write shapes or traffic scale diverge sharply.

**Broker vs. Mediator EDA:** Pick **Broker** (no central coordinator) for simple, maximally decoupled reactive pipelines; pick **Mediator/Orchestrator** when multi-step workflows need centralized state visibility, branching, timeouts, and error compensation.

## 4. Granularity Decision Heuristic (Disintegration vs. Integration Drivers)

Extract a module into an independent deployable service **only** when **Disintegration Drivers** outweigh **Integration Drivers**:
- **Disintegration Drivers (Split):** Radically different scaling/hardware profile (GPU/video worker vs. web API), strict security/compliance blast-radius isolation (PCI-DSS vault), autonomous multi-team release independence, isolating high-volatility code from stable core.
- **Integration Drivers (Keep Together):** Multi-entity ACID transactions, chatty low-latency call chains, tight data consistency requirements, small team size (<15 engineers).
