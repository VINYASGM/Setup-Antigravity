# Software Architecture Fundamentals & Domain Decomposition

Use this reference during Phase 2 (Analyze) and Brownfield Audits to reason rigorously about module boundaries, separation of concerns, coupling, cohesion, and domain ownership.

## 1. Fundamental Principles & Anti-Overengineering Calibrations

| Principle | Operational Intent | When Misapplied (Overengineering Signal) | Pragmatic Calibration |
| :--- | :--- | :--- | :--- |
| **Separation of Concerns** | Partition distinct responsibilities (domain policy, transport, persistence, UI) so changes stay localized. | Fragmenting one simple business step across six pass-through boilerplate files. | Separate orthogonal axes of change (e.g., billing rules vs. HTTP parsing), not arbitrary technical minutiae. |
| **SOLID — SRP** | One module has one business actor / reason to change. | Splitting a cohesive entity into a dozen single-method "manager" classes. | Group by domain actor and change frequency, not minimal function count. |
| **SOLID — OCP** | Extend behavior without rewriting stable core policy. | Abstract factories and plugin registries for a single concrete implementation. | Introduce extension seams when the 2nd–3rd real variant arrives, not speculatively. |
| **SOLID — LSP** | Subtypes honor parent preconditions, postconditions, and invariants. | Subclasses throwing `NotImplementedError` or weakening parent guarantees. | Favor composition over inheritance when behavioral contracts diverge. |
| **SOLID — ISP** | Callers depend only on the narrow operations they invoke. | Creating mirror `IFoo` interfaces 1:1 for every concrete class. | Define role interfaces only at substitutable seams (ports, external gateways, CQS splits). |
| **SOLID — DIP** | High-level domain policy owns abstraction ports; infrastructure adapts to them. | Injecting interfaces for pure stateless helpers or standard data structures. | Invert dependencies across I/O boundaries (databases, HTTP clients, queues, clocks, third-party SDKs). |
| **DRY vs. AHA** | Maintain one authoritative home for *business knowledge*. | Sharing DTOs or helpers across unrelated bounded contexts, coupling their lifecycles. | **Sandi Metz / AHA rule:** Prefer duplication over the wrong abstraction; never DRY across bounded contexts merely because fields share names. |
| **KISS & YAGNI** | Minimize moving parts; solve verified problems cleanly. | Adding Kafka, GraphQL, or generic rule engines for speculative future scale. | Design for ~10x near-term growth; keep reversible seams instead of speculative infrastructure. |

## 2. Quantitative Modularity Metrics

- **Cohesion (Best -> Worst):** Functional (all parts serve one task) -> Sequential -> Communicational -> Procedural -> Temporal -> Logical -> Coincidental (unrelated functions dumped into `utils.ts`). High **LCOM** (methods accessing disjoint private fields) signals a split candidate.
- **Coupling & Package Metrics (Yourdon/Constantine & Robert C. Martin):** Let `Ca` = Afferent Coupling (incoming callers) and `Ce` = Efferent Coupling (outgoing dependencies).
  - **Instability:** `I = Ce / (Ce + Ca)` (`0` = maximally stable/hard to change; `1` = maximally volatile).
  - **Abstractness:** `A = Abstract Types / Total Types`.
  - **Distance from Main Sequence:** `D = |A + I - 1|` (target near `0`).
  - **Zone of Pain (`A ~ 0, I ~ 0`):** Rigid, concrete, heavily depended-on code (e.g., central shared DB utility)—every edit ripples widely.
  - **Zone of Uselessness (`A ~ 1, I ~ 1`):** Pure abstractions with zero incoming callers—ceremonial overengineering.

## 3. Connascence (Diagnostic Upgrade Over Simple Coupling)

Two components are *connascent* if changing one forces modifying the other to preserve correctness. Evaluate along **Strength** (refactoring difficulty), **Degree** (count of affected callers), and **Locality** (distance across files/modules/services).

| Category | Connascence Type (Weakest -> Strongest) | Refactoring & Boundary Rule |
| :--- | :--- | :--- |
| **Static** (compile-time) | **Name** -> **Type** -> **Meaning** (magic numbers/strings) -> **Position** (arg order) -> **Algorithm** (shared hash/validation rule) | Acceptable inside a module; downgrade Meaning and Position to named constants or typed structs across boundaries. |
| **Dynamic** (runtime) | **Execution** (call order) -> **Timing** (race/timeout window) -> **Value** (multi-record invariant) -> **Identity** (shared mutable instance/queue) | Strictly minimize across module/service boundaries; never rely on implicit cross-boundary execution order or shared mutable state. |

**Weirich's Rule:** As locality decreases (across modules, services, or repos), convert stronger forms of connascence into weaker static forms (Name and Type via explicit, versioned contracts).

## 4. Strategic & Tactical Domain-Driven Design (DDD)

1. **Subdomain Classification (Drives Investment & Build vs. Buy):**
   - **Core Domain:** Competitive differentiator + high domain complexity -> **Build in-house**, invest rich domain modeling (Hexagonal/Ports & Adapters).
   - **Supporting Subdomain:** Enables operations, lower differentiation -> **Build simply** (Vertical Slice / CRUD) or customize off-the-shelf.
   - **Generic Subdomain:** Commodity capability (identity, payments, email, search) -> **Buy / adopt managed service** behind a thin adapter.
2. **Bounded Context & Ubiquitous Language:** Each Bounded Context owns one coherent vocabulary, domain model, and exclusive data schema. One business word (e.g., `Order`, `Account`) intentionally carries different attributes in Billing vs. Shipping.
3. **Context Mapping Patterns (Explicit Boundary Relationships):**
   - **Separate Ways:** Zero integration (prefer whenever integration cost outweighs value).
   - **Open Host Service (OHS) + Published Language (PL):** Upstream publishes one stable, versioned contract (OpenAPI, Protobuf, AsyncAPI) for many consumers.
   - **Customer-Supplier:** Upstream plans interfaces collaboratively with downstream contract tests.
   - **Conformist:** Downstream adopts upstream's model verbatim (acceptable for stable external standards or low-complexity supporting modules).
   - **Anti-Corruption Layer (ACL):** Downstream translates awkward external/legacy models at its edge so external structures never pollute core rules.
   - **Shared Kernel:** Two contexts share a tiny (<5%) mutually governed subset (e.g., `Money`). Unchecked growth creates a distributed monolith.
   - **Partnership:** Lockstep coordination between tightly interdependent teams; avoid for autonomous parallel agents.
4. **Tactical DDD (Apply Selectively to Complex Core Domains):** Enforce invariants inside transactional **Aggregates**, use immutable **Value Objects**, and emit **Domain Events** for meaningful state transitions. Skip tactical DDD boilerplate on simple CRUD subdomains.
