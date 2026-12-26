---
name: ui-refactor
description: >-
  Surgically redesigns existing production UIs to resolve UX friction, inconsistency, CSS bloat, and a11y debt without breaking workflows. Use for brownfield UI cleanup; not for greenfield builds (ui-new-product) or micro-polish (ui-polish).
disable-slash-command: false
---

# UI Refactor & Existing-Product Redesign Skill

## Purpose
Upgrade the usability, consistency, accessibility, and maintainability of an existing interface incrementally while preserving brand equity, working functionality, and user muscle memory.

## Invocation
- Explicit slash command: `/ui-refactor [route, component directory, or redesign goal]`.
- Strongly recommended: pair with `/plan` first to lock the refactor scope and approval gate before modifying code.

## Required Inputs
- Existing repository and running preview of the current UI.
- Clear scope (specific flows, pages, or component families to improve) and known user complaints or goals.

## Execution Procedure
- [ ] **1. Baseline Capture (Before Touching Code):**
  - Inspect stack, existing tests, token definitions, and component usage graph.
  - Capture before-screenshots and console/metrics baselines in built-in browser or `/browser` at 360 px and 1280 px.
- [ ] **2. Triage What to Preserve vs. Change:**
  - List **Preserve** items (working brand assets, established navigation muscle memory, API contracts, passing tests).
  - List **Fix** items ranked by impact: (a) Broken flows & WCAG 2.2 AA blockers (`accessibility-audit`), (b) Token/component duplication (`design-system audit-consistency`), (c) Mobile/reflow breaks (`responsive-design`), (d) Visual hierarchy & copy friction (`ui-design`).
- [ ] **3. Draft Staged Refactor Plan:** Group edits into small, reversible vertical slices (e.g., Slice 1: Consolidate semantic tokens → Slice 2: Standardize Button/Input primitives → Slice 3: Refactor target page layout & states). Pause for user review if scope crosses > 5 files or alters visual identity.
- [ ] **4. Execute Incrementally With Component Reuse:**
  - Consolidate duplicate variants into shared primitives rather than creating parallel "v2" clones that leave dead CSS behind.
  - Migrate hardcoded styles to semantic tokens and clean `@layer` cascade rules.
  - Add missing loading, empty, and error states without mutating unrelated business logic.
- [ ] **5. Verify No Functional or Visual Regressions:**
  - Run typecheck, lint, and full existing test suite (keep tests honest—fix code, never weaken assertions).
  - Execute `ui-review` live browser comparison (before vs. after screenshots, keyboard check, zero console errors, mobile overflow check).

## Relevant Skills
- **Orchestrated Skills:** `design-system` (`audit-consistency`), `accessibility-audit`, `responsive-design`, `ui-design`, `frontend-ui`, `ui-review`.
- **Built-in Pairings:** `/plan` (pre-edit approval), `/diff` (file-by-file verification), `/browser` (before/after capture).

## Decision Criteria
- **Surgical Over Rewrite:** If an existing layout communicates clearly and only suffers from spacing, contrast, and mobile bugs, fix tokens and CSS in place rather than rebuilding the DOM.
- **Delete Dead Code Safely:** Remove orphaned CSS classes and duplicate legacy components only after verifying zero references across the repository.

## Gotchas
- **Trap:** Introducing a parallel styling library (e.g., adding Tailwind or a second UI kit) during a refactor of an existing CSS Modules/Sass app, doubling CSS weight and fragmenting patterns. **Fix:** Refactor idiomatically inside the project's existing styling stack unless an explicit migration was approved.

## Expected Outputs
- Before/After Baseline Comparison (screenshots + resolved issue list)
- Staged, Reversible Code Diff (inspectable via `/diff` or Review Changes)
- Verification Summary confirming zero regressions

## Validation & Completion Criteria
- Before and after visual evidence captured on desktop and mobile.
- Existing automated tests pass without weakened assertions.
- Zero duplicate legacy styles or orphaned "v2" components left behind.

## Non-Use Conditions
- **Do NOT Use When:** Building a greenfield UI from scratch (`ui-new-product`) or doing final pre-release micro-polish (`ui-polish`).
