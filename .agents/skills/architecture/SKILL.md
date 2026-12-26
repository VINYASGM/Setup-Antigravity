---
name: architecture
description: >-
  Create or evaluate lightweight Architecture Decision Records (ADRs) in docs/adr/. Use for quick technology choices or single ADR authoring; use system-design-architect for full 7-phase validated architecture, contracts, and parallel work packages.
---

# Architecture Decision Records (ADR)

Create an Architecture Decision Record (ADR) in `docs/adr/` or evaluate a proposed design decision. For full 7-phase greenfield design, C4 blueprints, MADR 7-point validation, or multi-agent partitioning, use `system-design-architect`.

## Pre-Flight Checks
1. Inspect existing ADRs in `docs/adr/` (index: `docs/adr/README.md`) to avoid contradicting accepted invariants.
2. Query `.antigravity/graph.json` to verify real module boundaries, callers, and dependencies.
3. For broader HLD/LLD and scalability sizing, pair with `system-design` (lightweight) or `system-design-architect` (validated bundle).

## Modes
- **Create an ADR:** Save as `docs/adr/XXXX-short-title.md` and add a row to `docs/adr/README.md` using `[[XXXX-short-title|ADR-XXXX]]`.
- **Evaluate a design:** Audit a proposal against existing ADRs, `.antigravity/graph.json`, constraints, and NFRs.
- **Component design:** Define boundaries and trade-offs, then hand off contracts to `design-an-interface`.

## ADR Format (aligned with `docs/adr/README.md`)
```markdown
# ADR-XXXX: [Title]

- **Status**: Proposed | Accepted | Deprecated | Superseded by ADR-YYYY
- **Date**: YYYY-MM-DD
- **Authors**: [Names / Agent IDs]
- **Tags**: #architecture #security #memory

## Context & Problem Statement
[Situation, requirements, and forces at play]

## Decision Drivers
- [Constraint or non-functional requirement]

## Considered Options
1. **Option A** — Complexity, cost, scalability, familiarity, pros/cons
2. **Option B** — Complexity, cost, scalability, familiarity, pros/cons

## Decision Outcome
Chosen Option: **[Option X]** because [rationale and key trade-offs].

### Positive Consequences
- [What becomes easier]

### Negative Consequences / Tradeoffs
- [What becomes harder or must be revisited]

## Invariants & Compliance Rules
- [Testable rule all agents and developers must follow]
```

## Verification, Output & Non-Use Conditions
- **Verify:** ADR file follows `XXXX-short-title.md`, is indexed in `docs/adr/README.md`, and does not silently overwrite an accepted ADR (supersede instead).
- **Do NOT Use When:** Authoring Type 1 validated 7-point MADR packages (`system-design-architect`) or implementing feature code (`feature-dev`).
