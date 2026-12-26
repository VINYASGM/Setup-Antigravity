> Load on demand from `documentation` and `design-an-interface`. *(Repository ADRs in `docs/adr/` follow `docs/adr/README.md` as primary format; see [documentation-and-adr-templates.md](./documentation-and-adr-templates.md).)*

# API, Architecture (C4/ADR) & Code Documentation

## 1. Purpose
Keep technical contracts, architectural diagrams, decision history, and inline code documentation living beside the code—derived from actual schemas and source files so they stay accurate, reviewable, and useful.

## 2. Invocation Conditions
- Authoring or updating OpenAPI, AsyncAPI, GraphQL, or gRPC API documentation and examples.
- Producing C4 architectural views or recording significant design trade-offs in numbered ADRs (`docs/adr/`).
- Writing or auditing public API docstrings and inline comments explaining non-obvious invariants.

## 3. Inputs, Outputs & Prerequisites
- **Required Inputs:** Target API surface, subsystem, or architectural decision; repo root; existing spec/ADR conventions.
- **Expected Outputs:** Validated API specs/docs (with realistic happy + RFC 9457 error examples), C4 Mermaid/Structurizr diagrams (<=15 nodes/diagram + legend), immutable `docs/adr/NNNN-*.md` file(s), concise why-focused docstrings/comments, and validator results.
- **Prerequisites:** `codebase-analysis` (`references/architecture-and-flow-discovery.md`) completed; `git status --short`. Load `GEMINI.md` and `./documentation-and-adr-templates.md` (Sections 2–3).

## 4. Execution Procedure
1. **API Documentation (Spec-Driven Truth):**
   - Inspect live route handlers, DTOs, auth middleware, rate limits, pagination, and error mappers before authoring.
   - Maintain machine-readable specs (`OpenAPI 3.1/3.2`, `AsyncAPI 3.0`, `GraphQL SDL`, `.proto`) alongside code; include business descriptions, auth schemes, idempotency headers, status codes, RFC 9457 error examples, and realistic happy + failure payloads.
   - Validate specs deterministically (`oasdiff validate`, `oasdiff breaking`, Spectral/Redocly, `buf lint`, GraphQL validator).
2. **Architecture Documentation (C4 Diagrams-as-Code):**
   - Author **Level 1 (System Context)** and **Level 2 (Containers)** diagrams in `docs/architecture/` using Mermaid or Structurizr DSL directly from verified deployables, data stores, queues, and external integrations. Add **Level 3 (Components)** only for high-complexity containers; skip manual Level 4 class diagrams.
   - Keep each diagram <=15 nodes, include a clear legend and text summary/caption, never mix C4 zoom levels on one canvas, and validate Mermaid syntax (`mmdc` if available).
3. **Architecture Decision Records (Immutable MADR):**
   - Create `docs/adr/NNNN-short-kebab-title.md` (sequential numbering) using the template in `./documentation-and-adr-templates.md`. Record **Context, Decision Drivers, Considered Options (including rejected/negative decisions!), Decision, Consequences, and Fitness Rule**.
   - **Immutability Rule:** Never overwrite an accepted ADR's decision; create a new ADR that `Supersedes ADR-XXXX` and update only the old ADR's status header to `Superseded by ADR-YYYY`.
4. **Code Documentation (Explain "Why", Never Restate "What"):**
   - Document public module/function contracts (parameters, return semantics, error conditions, concurrency/thread-safety expectations, side effects) in the language's idiomatic format (JSDoc/TSDoc, Google/NumPy docstrings, GoDoc, Rustdoc, Javadoc).
   - Delete or rewrite redundant comments that merely narrate syntax (`// increment i`); keep/add inline comments ONLY for non-obvious invariants, edge-case workarounds, performance/security rationale, or external protocol quirks.

## 5. Decision-Making Rules
- **IF** an API spec is auto-generated from code annotations -> enrich annotations/descriptions/examples at the code source rather than hand-editing generated output files.
- **IF** a proposed architectural decision was rejected (e.g., "Why we did NOT split into microservices") -> still record it as a brief ADR to prevent repeating the debate later.
- **IF** an architectural boundary is documented in C4/ADR -> recommend or link an executable architecture fitness check (`ArchUnit`, `dependency-cruiser`, `import-linter`, `Packwerk`).

## 6. Safety Constraints & Failure Handling
- **Safety Constraints:** Enforce `GEMINI.md`. NEVER invent endpoints, fields, auth guarantees, or diagram components absent from the repository. Never mutate historical accepted ADR decisions. Delegate Git ops via `./orchestration-routing.md`.
- **Failure Handling:** Cap spec/diagram validation retries at 3. If spec linters or `mmdc` are unavailable, validate YAML/JSON/Mermaid syntax carefully and label tool validation `UNVERIFIED`.

## 7. Validation & Completion Criteria
- **Validation Criteria:** API spec validates cleanly with 0 unresolved `$ref`s and matches actual code routes/schemas; C4 diagrams respect single zoom level per view; ADRs follow immutable numbering; code docs explain contracts/why without noise.
- **Completion Criteria:** Specs, diagrams, ADRs, and code comments accurately mirror live implementation and pass available validators.

## 8. Reporting Format
Standard Skill Execution Report (`./structured-output-schemas.md`) listing created/updated Specs, C4 Views, ADRs, Code Doc targets, and Validator Exit Codes.

## 9. Related Skills & Non-Use Conditions
- **Related Skills:** Follows `codebase-analysis` (`references/architecture-and-flow-discovery.md`); pairs with `backend-and-api-development`, `changelog-and-doc-sync`, and `documentation`.
- **Do NOT Use When:** Writing developer onboarding/READMEs (`documentation`) or curating release changelogs (`changelog-and-doc-sync`).
