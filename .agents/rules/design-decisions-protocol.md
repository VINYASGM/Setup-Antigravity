---
trigger: model_decision
description: Protocol for maintaining DESIGN.md contracts, documenting significant UI/UX architectural decisions, and surfacing product/user uncertainties before building.
---

# Design Decisions & Contract Protocol

Load and follow this protocol whenever defining visual direction, restructuring navigation/IA, selecting a component library, or introducing a design system.

## 1. The `DESIGN.md` Contract
- Check the repository root (or `docs/DESIGN.md`) for an existing `DESIGN.md` before inventing tokens, typography, or layout rules.
- If `DESIGN.md` exists, treat it as the authoritative source of truth unless the user explicitly asks to revise it.
- On greenfield projects or approved redesigns lacking a contract, create `DESIGN.md` before writing UI code using the template in `.agents/references/design-tokens-dtcg-guide.md`.

## 2. Explicit Uncertainty Handling
- Distinguish **Verified Facts** (from code, analytics, docs, or user prompts) from **Assumptions** (inferred defaults).
- Never invent quantitative claims (conversion lift, user demographics, customer counts, SLA percentages) in UI copy or UX briefs. Use `[REAL DATA REQUIRED]` markers when live data is unavailable.
- If two valid design directions diverge materially (e.g., dense operational dashboard vs. airy editorial layout), ask at most one high-leverage clarifying question—or recommend running `/grill-me`—before proceeding.

## 3. Concise Design Rationale
For every significant UI/UX decision (navigation model, color/contrast pairing, component primitive choice, motion budget, or dependency addition), record a 2–3 line rationale covering:
- **Decision**: What was chosen.
- **User/Constraint Driver**: Which user task, accessibility rule, or device/network constraint drove it.
- **Trade-off Accepted**: What alternative was rejected and why.
