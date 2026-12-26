# Documentation, C4, ADR, Changelog & Drift-Audit Templates (Shared Reference)

Load on demand from `documentation`, `changelog-and-doc-sync`, and `architecture`. *(Repository ADRs live in `docs/adr/` and follow `docs/adr/README.md` as the primary contract; use `system-design-architect/templates/architecture-decision-record.md` when Type 1/Type 2 reversibility + 7-point MADR validation is required.)*

## 1. Diátaxis Four-Quadrant Classification (Never Mix Modes on One Page)

| Mode | Reader State | Purpose | Must Include | Must Exclude |
| --- | --- | --- | --- | --- |
| **Tutorial** | Learning (action) | Guided lesson building confidence | Working end-to-end minimal exercise, verified steps | Exhaustive options, architectural debates |
| **How-To Guide** | Working (action) | Practical recipe solving one real goal | Prerequisites, numbered steps, verification check | Long conceptual background before Step 1 |
| **Reference** | Working (knowledge) | Accurate, neutral description of machinery | Parameters, schemas, CLI flags, limits, defaults (derived from code/specs) | Opinions, narrative stories, onboarding steps |
| **Explanation** | Learning (knowledge) | Context, trade-offs, and "why" | Design rationale, comparisons, diagrams, consequences | Step-by-step setup procedures |

## 2. Style & Docs-as-Code Quality Gates

- Follow the Google Developer Documentation Style Guide unless the repo defines its own: plain English, second person ("you"), active voice, present tense, sentence-case headings, conditions before instructions, descriptive link text, ISO 8601 dates (`YYYY-MM-DD`), identifiers in backticks.
- Store docs beside code in Git; derive API references from OpenAPI 3.1/3.2, AsyncAPI 3.0, GraphQL SDL, or Protobuf schemas rather than hand-typing endpoints.
- Mechanical checks: Markdown lint (`markdownlint-cli2`), relative link + `#anchor` check, Mermaid syntax check (<=15 nodes per diagram + caption), and executing runnable setup/quickstart commands.

## 3. Architecture Documentation (C4 Levels & Immutable Repository ADR)

- **C4 Model:** Default to **Level 1 (System Context)** and **Level 2 (Containers)** stored in `docs/architecture/` as Mermaid or Structurizr diagrams-as-code; add **Level 3 (Components)** only for complex containers; skip hand-drawn Level 4 (Code) diagrams (generate from code/IDE on demand). Always include a legend.
- **Immutable ADR Convention (`docs/adr/NNNN-short-kebab-title.md`):** Never rewrite an accepted ADR's decision; supersede it with a new numbered ADR and update `docs/adr/README.md` with Obsidian wikilink syntax (`[[NNNN-short-kebab-title|ADR-NNNN]]`). See `docs/adr/README.md` for the standard template (`Context & Problem Statement`, `Decision Drivers`, `Considered Options`, `Decision Outcome`, `Invariants & Compliance Rules`). For Type 1 high-risk architectural decisions validated by `validate_architecture.py adrs`, use `.agents/skills/system-design-architect/templates/architecture-decision-record.md`.

## 4. Keep a Changelog 2.0.0 & Semantic Versioning 2.0.0

- File name: `CHANGELOG.md`, newest version first, top `## [Unreleased]` section, ISO 8601 dates (`## [X.Y.Z] - YYYY-MM-DD`), linked version-compare URLs.
- Use **only the six standard change types**: `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security` (lead Security entries with CVE ID). Never add a "Dependencies" category (describe user-visible effects under the appropriate type, or omit internal bumps). Never dump raw `git log`.
- Disambiguation: If old behavior was a bug -> `Fixed`; if old behavior was intentional and now behaves differently -> `Changed`. Always announce deprecations in a MINOR release before removing in a MAJOR release.
- SemVer alignment: `MAJOR` = incompatible public change (include migration steps); `MINOR` = backward-compatible addition; `PATCH` = backward-compatible fix; `0.y.z` = unstable initial dev.

## 5. Citation-Backed Doc-Drift Audit Schema

Every documentation synchronization audit MUST output a table with zero uncited claims:

| # | Documented Claim | Doc Location (`file:line`) | Authoritative Code/Config (`file:line`) | Verdict (`MATCHES` \| `DIFFERS` \| `UNVERIFIABLE`) | Source of Truth & Action |
| --- | --- | --- | --- | --- | --- |
| 1 | `<Exact claim>` | `<README.md:42>` | `<src/config.ts:18>` | `DIFFERS` | `Code is truth -> update README` (or escalate if code bug) |
