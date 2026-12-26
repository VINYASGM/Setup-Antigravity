---
name: ui-release-gate
description: >-
  Final 5-pillar ship/no-ship UI release gate combining responsive checks, WCAG 2.2 audit, throttled mobile CWV, consistency review, and live browser QA. Use before major UI merges/launches; use deploy-checklist for full-stack SRE PRR.
disable-slash-command: false
---

# Final UI Validation Gate Skill

## Purpose
Provide an objective, evidence-backed ship/no-ship release gate proving that the implemented interface works across viewports, keyboards, assistive technologies, and constrained mobile hardware.

## Invocation
- Explicit slash command: `/ui-release-gate [production preview URL and critical routes]`.
- Pair with `/goal` (to iterate until all gates pass) or `/swarm` (pairing builders with read-only `@ui-auditor` / ``ui-auditor``).

## Required Inputs
- Production build preview URL (preferred over dev server) and list of critical user journeys (e.g., landing, signup/login, checkout/core workspace, settings).

## Execution Procedure
Execute all five verification pillars and map every pillar to concrete observed evidence:
- [ ] **1. Build & Deterministic Static Gate:** Run production build, typecheck, linter, unit/component tests, and `node ./scripts/ui-lint-hook.js` on target UI files. Confirm zero build warnings hiding broken assets or hydration mismatches.
- [ ] **2. Responsive & Ergonomics Gate (`responsive-design audit`):** Verify zero horizontal overflow (`scrollWidth <= clientWidth`) at 320 px, 360 px, 390 px, 768 px, and 1280 px; confirm touch targets ≥ 44–48 px (never < 24 px), safe-area padding, and mobile navigation operability.
- [ ] **3. Accessibility Gate (`accessibility-audit`):** Run automated `axe-core` / Lighthouse a11y checks (0 critical/serious violations) PLUS manual keyboard walkthrough (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`, Arrows), Focus Not Obscured (2.4.11), 200% zoom (1.4.4), WCAG 2.2 AA + APCA contrast, and `prefers-reduced-motion: reduce`.
- [ ] **4. Low-End Performance Gate (`ui-performance`):** Profile production build under throttled mobile (4× CPU, slow 4G). Verify LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.10, explicit image dimensions, `fetchpriority="high"` on LCP hero, and compressed JS/CSS/font budgets.
- [ ] **5. Visual, Copy & Functional QA Gate (`ui-review`):** Inspect desktop + mobile screenshots (light & dark), verify zero console or 4xx/5xx network errors, test every primary CTA and form error/recovery flow, confirm all 4 states (loading/empty/error/success), and confirm zero dead controls or placeholder copy (`[REAL DATA]`, Lorem Ipsum).

## Relevant Skills
- **Orchestrated Verification Skills:** `responsive-design` (`audit`), `accessibility-audit`, `ui-performance`, `ui-review`, `design-system` (`audit-consistency` if drift suspected).
- **Subagent & Built-in Pairings:** `@ui-auditor` (independent verifier), `/goal` (autonomous fix-until-pass), `/swarm` (cross-model ``ui-auditor``), `/browser` (Lighthouse, traces, screenshots).

## Decision Criteria
- **SHIP:** Zero P0/Blockers across all 5 pillars; any remaining items are minor P2 polish documented for follow-up.
- **BLOCK:** Any console error, broken critical journey, horizontal overflow on mobile, WCAG 2.2 AA violation, missing image dimensions causing CLS > 0.1, or failing build/test.
- **No Unverified Claims:** Never mark a gate `PASS` unless the corresponding command, browser check, or trace actually ran in this session.

## Expected Outputs
A Final UI Release Gate Walkthrough artifact containing:
- Executive Verdict (`SHIP` or `BLOCK`)
- 5-Pillar Evidence Scorecard Table (`Pillar | Tool/Method | Measured Result | Status`)
- Blocking Defects List (`file:line` + reproduction steps) if `BLOCK`
- Curated Desktop & Mobile Proof Screenshots

## Validation & Completion Criteria
- Every single pillar is backed by observed command output, browser metrics, or captured screenshots—never inferred from code reading alone.
- All blockers are either resolved and re-verified or explicitly surfaced to block release.

## Non-Use Conditions
- **Do NOT Use When:** Running a full-stack backend/infra Production Readiness Review (`deploy-checklist`).
