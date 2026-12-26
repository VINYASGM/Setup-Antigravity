---
name: information-architecture
description: >-
  Designs content hierarchy, navigation models, page taxonomy, URL state, and progressive disclosure. Use when structuring apps or multi-step flows; not for visual styling (ui-design) or user discovery (ui-research).
disable-slash-command: false
---

# Information Architecture Skill

## Purpose
Organize content, navigation, page hierarchy, and URL state so users always know where they are, where they can go, and what to do next with minimal cognitive load.

## Invocation
- Autonomous when planning site maps, navigation bars, dashboards, onboarding flows, or form structures.
- Explicit slash command: `/information-architecture [app scope, routes, or brief]`.

## Required Inputs
- Product objectives / UX Research Brief (or existing codebase routes and navigation components).
- Content inventory or list of primary user tasks.

## Execution Procedure
- [ ] **1. Audit Existing Routes & Navigation (Brownfield):** Inspect router configuration, navigation components, and deep links before proposing structural changes.
- [ ] **2. Group Content by User Mental Model:** Categorize features by what users accomplish in plain language ("Notifications", not "Webhook Config"). Eliminate internal database or org-chart jargon.
- [ ] **3. Select the Navigation Model:** Choose bottom tab bar, top bar, sidebar/rail, drawer, or hybrid based on destination count, switching frequency, and primary viewport.
- [ ] **4. Define Page Hierarchy & Progressive Disclosure:** For each key screen, specify: Primary Objective (1 per view), Primary Action (max 1 dominant CTA), Supporting Context, and Deferred Details (tabs, accordions, drawers, or sub-routes).
- [ ] **5. Design Stateful URLs & Deep-Linkability:** Specify which UI states (filters, search query, active tab, pagination, sort order) live in URL query parameters so back/forward, refresh, and link sharing work reliably.
- [ ] **6. Structure Multi-Step & Form Flows:** Read `.agents/references/ui-principles.md` (Form UX section) when structuring signup, checkout, or configuration forms (split into multi-step with progress bar at 6+ fields or high-stakes flows).
- [ ] **7. Verify Wayfinding & Consistent Help:** Confirm breadcrumbs (depth ≥ 3), active location indicators (`aria-current="page"`), skip links, and consistent help placement (WCAG 2.2 SC 3.2.6).

## Relevant Skills
- **Upstream:** `ui-research` (user tasks and journey priorities).
- **Collaborating & Downstream:** `ui-design` (visual hierarchy & layout), `responsive-design` (mobile thumb-zone nav adaptation), `accessibility-audit` (landmarks & focus order), `frontend-ui` (routing & URL state implementation).

## Decision Criteria
- **3–5 equal-priority, high-frequency mobile destinations:** Use a persistent bottom tab bar (never > 5 tabs; never place actions in a navigation tab bar; avoid burying core flows under "More").
- **> 5 destinations, deep hierarchy, or infrequent secondary links:** Use a desktop sidebar/rail collapsing to a clear mobile drawer or hybrid tab bar + account sheet. Never use a hamburger menu to hide unresolved IA.
- **Navigation vs. Action:** URL transitions use `<a>`; state mutations use `<button>`.
- **Cognitive Load Cap:** Prevent redundant entry across steps (WCAG 2.2 SC 3.3.7) by pre-populating or keeping context visible.

## Gotchas
- **Trap:** Putting `role="menu"` on site navigation bars. **Fix:** `role="menu"` is for action menus; site navigation uses `<nav>` with lists of `<a>` elements and `aria-current="page"`.
- **Trap:** Storing filters, active tabs, or pagination only in ephemeral component state. **Fix:** Sync shareable/navigable view state to URL query parameters.

## Expected Outputs
An Information Architecture Spec containing:
- Plain-language Site Map / Route Tree (with URL query state contract)
- Desktop & Mobile Navigation Model (with rationale)
- Per-Screen Content Hierarchy & Progressive Disclosure Outline
- Form / Multi-Step Flow Breakdown (if applicable)

## Validation & Completion Criteria
- Every primary user task is reachable within ≤ 3 clicks/taps.
- Every navigation label is 1–2 plain, user-centric words without system jargon.
- Mobile and desktop navigation preserve full capability with zero dead ends.
- Stateful URLs and browser Back behavior are explicitly specified.

## Non-Use Conditions
- **Do NOT Use When:** Defining visual aesthetics (`ui-design`), conducting user discovery (`ui-research`), or implementing component code (`frontend-ui`).
