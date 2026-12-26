---
name: ui-review
description: >-
  Live browser UI QA across desktop and mobile viewports: visual hierarchy, console/network errors, interactive flows, basic a11y, and regressions. Use for reviewing implemented UI; not for deep WCAG (accessibility-audit) or CWV profiling (ui-performance).
disable-slash-command: false
---

# UI Quality Assurance & Review Skill

## Purpose
Catch visual defects, broken layouts, runtime console errors, dead interactions, anti-slop drift, and regressions in a live browser before changes reach users.

## Invocation
- Autonomous after implementing or modifying any UI surface, or when asked to review/QA a screen.
- Explicit slash command: `/ui-review [URL, route, or changed file paths]`.

## Required Inputs
- Running local/staging URL and/or modified UI source files.
- `DESIGN.md` (if present) for visual contract checking.

## Execution Procedure
Read `.agents/references/visual-quality-checklist.md` before scoring visual output.
- [ ] **1. Static Code & Anti-Pattern Pre-Check:** Run `node ./scripts/ui-lint-hook.js` on modified UI files and inspect for banned patterns (`<div onClick>`, `transition: all`, missing `width`/`height` on images, unlabeled icon buttons, `outline-none` without `focus-visible`, hardcoded hex colors bypassing tokens, dead `href="#"` controls, missing empty/loading/error states).
- [ ] **2. Launch Live Browser Inspection:**
  - In Antigravity App (eligible accounts): use the built-in browser subagent directly.
  - In Antigravity CLI / IDE / VS Code (or unmanaged Workspace accounts): invoke `/browser` targeting the local preview URL (or Playwright MCP if explicitly enabled).
- [ ] **3. Inspect Console & Network Health:** Verify zero uncaught exceptions, zero framework hydration mismatches, zero 404/500 asset failures, and zero broken font/image requests.
- [ ] **4. Multi-Viewport Visual Capture:** Capture visible-page (and key element) screenshots at 360×800 (mobile) and 1280×800 (desktop) in light and dark modes (if supported). Save screenshots to conversation artifacts when user visual review/annotation is helpful.
- [ ] **5. Audit Visual & Layout Quality:** Inspect captured screenshots against `.agents/references/visual-quality-checklist.md`: check horizontal overflow (`scrollWidth <= clientWidth`), text clipping/wrapping, optical alignment, card/spacing consistency, contrast legibility, hero fold balance, and absence of AI-slop artifacts.
- [ ] **6. Exercise Key Interactive Flows:** Click primary CTAs, open/close navigation drawers and modals, submit valid and invalid forms, trigger empty/error states, and tab through interactive controls to confirm visible, non-obscured focus.
- [ ] **7. Run or Update Regression Checks (If Present):** Execute project visual/ARIA snapshot tests (`toMatchAriaSnapshot`, `toHaveScreenshot`, Storybook, or Vitest/Testing Library suites). Never weaken or delete failing assertions to force green builds.
- [ ] **8. Deliver Structured Review & Fix Plan:** Categorize findings as **Blocker** (Must Fix), **Major** (Usability/Consistency), or **Polish** (Minor). If authorized to fix, patch root causes and re-capture after-screenshots.

## Relevant Skills
- **Upstream:** `frontend-ui`, `ui-refactor`, `ui-polish`.
- **Collaborating & Escalation:** `accessibility-audit` (deep WCAG 2.2 findings), `responsive-design` (multi-viewport fixes), `ui-performance` (CWV bottlenecks), `design-system` (`audit-consistency`), `@ui-auditor` (independent review), `ui-release-gate` (full pre-ship gate).

## Decision Criteria
- **Independent Verification for High-Stakes PRs:** Pair with the read-only `@ui-auditor` subagent (or `/swarm `ui-auditor`` on a second model) to counter self-review blind spots.
- **Artifact Restraint:** Save only high-signal before/after screenshots and failing-state captures as artifacts; avoid flooding the review panel with redundant frames.

## Gotchas
- **Trap:** Checking only 1440 px desktop screenshots while missing broken mobile drawers, clipped sticky bars, or console errors. **Fix:** Always inspect both 360 px mobile and 1280 px desktop plus console/network logs.
- **Trap:** Treating passing unit tests as proof of visual layout correctness. **Fix:** Unit tests run without a real DOM/layout engine; live browser inspection is mandatory.

## Expected Outputs
A concise UI QA Review Report containing:
- Verdict (`PASS` / `PASS WITH POLISH` / `FAIL — BLOCKERS FOUND`)
- Console, Network & Hydration Health Summary
- Findings Table (`Severity | Category | Viewport | file:line | Observed Defect | Required Fix`)
- Saved Screenshot Artifacts (before/after when fixes are applied)

## Validation & Completion Criteria
- Live browser executed on both mobile (360–390 px) and desktop (1280 px+) viewports.
- Console errors, failed asset requests, and horizontal overflow explicitly checked and reported.
- Interactive flow (form/modal/navigation/keyboard) tested end-to-end, not merely passive page load.

## Non-Use Conditions
- **Do NOT Use When:** Running a deep WCAG 2.2 compliance audit (`accessibility-audit`) or CWV profiling (`ui-performance`).
