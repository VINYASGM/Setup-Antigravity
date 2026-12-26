---
name: ui-new-product
description: >-
  5-stage gated greenfield UI/UX workflow chaining ui-research, information-architecture, ui-design, design-system, frontend-ui, and ui-release-gate. Use for new web apps/sites from scratch; not for auditing existing UIs (ui-review/ui-refactor).
disable-slash-command: false
---

# New Product UI Workflow Skill

## Purpose
Guide an AI agent and engineer through a disciplined, gated greenfield UI/UX lifecycle so research, IA, visual design, tokens, implementation, and verification build cleanly on each other without jumping straight to generic boilerplate code.

## Invocation
- Explicit slash command: `/ui-new-product [product concept or brief]`.
- Pair with `/grill-me` first if requirements are vague, and `/plan` before Stage 4 implementation.

## Required Inputs
- Product goal, target audience (or explicit permission to run a brief discovery interview), and target tech stack (or existing empty/scaffolded repo).

## Execution Procedure
Execute these five gated stages sequentially, invoking each specialized skill cleanly:
- [ ] **Stage 1 — Clarify & Research (`ui-research`):**
  - Inspect repo/stack. If core user tasks, constraints, or conversion goals are ambiguous, ask one targeted clarifying question (or recommend `/grill-me`).
  - Execute `ui-research` to produce a compact UX Research Brief (primary user tasks, real-world device/network constraints, core user journeys, explicit assumptions).
- [ ] **Stage 2 — Structure (`information-architecture`):** Execute `information-architecture` to define the plain-language site map, desktop + mobile navigation model, URL state contract, and per-screen content hierarchy.
- [ ] **Stage 3 — Visual Direction & Tokens (`ui-design` → `design-system`):**
  - Execute `ui-design` to establish typography, verified OKLCH + WCAG 2.2/APCA color system, layout rhythm, and save `DESIGN.md`.
  - Execute `design-system` (`bootstrap`) to generate W3C DTCG 2025.10 tokens, CSS custom properties / `@theme`, and core primitive state specs.
  - **Approval Gate:** Present `DESIGN.md` and the IA outline to the user for quick confirmation before writing full page code (unless running autonomously under `/goal`).
- [ ] **Stage 4 — Build (`frontend-ui` + `responsive-design` + `interaction-design`):**
  - Implement reusable primitives first, then compose pages mobile-first using `frontend-ui` and `responsive-design`.
  - Wire complete loading, empty, error, and populated states plus justified compositor-only micro-interactions (`interaction-design`).
- [ ] **Stage 5 — Validate (`ui-release-gate` / `ui-review`):**
  - Run typecheck, lint, unit tests, and live browser QA (`ui-review`) across 360 px mobile and 1280 px desktop, plus keyboard/accessibility verification (`accessibility-audit`) and production bundle/CWV check (`ui-performance`).
  - Fix every blocker and deliver a concise Walkthrough artifact with final screenshots.

## Relevant Skills
- **Orchestrated Chain:** `ui-research` → `information-architecture` → `ui-design` → `design-system` → `frontend-ui` + `responsive-design` + `interaction-design` → `ui-review` + `accessibility-audit` + `ui-performance` (or `ui-release-gate`).
- **Built-in Pairings:** `/grill-me` (scoping), `/plan` (gated approval), `/browser` (visual verification).

## Decision Criteria
- **Proportion Effort to Scope:** For a compact single-page marketing site or MVP tool, keep Stages 1–3 to a single concise combined brief + `DESIGN.md` (~1–2 pages) rather than bureaucratic overhead.
- **Zero Slop Gate:** Reject generic SaaS templates, invented metrics/testimonials, and unrequested heavy libraries at Stage 3 before writing code.

## Expected Outputs
- `DESIGN.md` visual & IA contract
- Token definitions + reusable UI primitives + responsive page implementation (all 4 UI states)
- Verification Walkthrough artifact with desktop & mobile screenshots and check results

## Validation & Completion Criteria
- All five stages completed in order without skipping the design contract or live browser verification.
- Zero console errors, zero horizontal overflow at 360 px and 1280 px, WCAG 2.2 AA baseline verified, and compressed bundle weight reported.

## Non-Use Conditions
- **Do NOT Use When:** Auditing or refactoring an existing production UI (`ui-review` / `ui-refactor`).
