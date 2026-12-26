---
name: accessibility-audit
description: >-
  Audits and remediates web UIs against WCAG 2.2 AA/AAA, WAI-ARIA APG keyboard contracts, screen reader semantics, and WCAG/APCA contrast (automated + manual pass). Use for a11y audits/fixes; not for visual styling (ui-design) or CWV speed (ui-performance).
disable-slash-command: false
---

# Accessibility Audit & Remediation Skill

## Purpose
Achieve genuine assistive-technology usability and verifiable WCAG 2.2 Level AA conformance by combining automated `axe-core` scanning (~57% defect coverage per Deque Systems data) with mandatory live keyboard, focus, contrast, and screen-reader semantics verification (~43% manual gap).

## Invocation
- Autonomous when accessibility, WCAG, ARIA, keyboard navigation, focus states, or screen reader compatibility is involved.
- Explicit slash command: `/accessibility-audit [URL, route, or component path]`.

## Required Inputs
- Source code paths and/or running application URL.
- Target conformance level (default: WCAG 2.2 Level AA; elevate to AAA if requested).

## Execution Procedure
Read `.agents/references/accessibility-checklist.md` before executing the audit.
- [ ] **1. Static Semantic & Markup Inspection:**
  - Verify native HTML landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`), single logical `<h1>`, unbroken heading hierarchy (`h1`–`h6`), skip-to-main link, and `<html lang="...">`.
  - Flag `<div onClick>` / `<span onClick>`, missing `<label>` associations, icon buttons missing `aria-label`, decorative icons missing `aria-hidden="true"`, missing `alt` attributes (`alt=""` for decorative), and `user-scalable=no`.
- [ ] **2. Automated Scan (Layer 1 — ~57% Coverage):** Run existing project accessibility suites (`@axe-core/playwright`, `vitest-axe`, `jest-axe`, or Lighthouse accessibility audit via `/browser`) if available, and inspect the live accessibility tree via built-in browser / `/browser` (or Playwright MCP if enabled). Log every violation and every incomplete node requiring manual judgment.
- [ ] **3. Dual Contrast & Non-Text Contrast Audit:**
  - Verify normal text (≥ 4.5:1), large text ≥ 24 px / ≥ 18.6 px bold (≥ 3:1), and UI boundaries/focus rings/icons (SC 1.4.11 ≥ 3:1).
  - Run APCA readability check (Lc 75 body / Lc 60 display), focusing on dark-mode muted text, tinted badges, and hover/disabled states. Confirm color is never the sole carrier of meaning (SC 1.4.1).
- [ ] **4. Interactive Keyboard & WAI-ARIA APG Audit (Layer 2 — Mandatory Manual Pass):**
  - Navigate the live page using keyboard alone (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`, Arrow keys, `Home`, `End`).
  - Verify Focus Visible (2.4.7) and Focus Not Obscured (2.4.11) under sticky headers, footers, and banners.
  - Verify No Keyboard Trap (2.1.2) and exact WAI-ARIA APG keyboard contracts for Modals (focus trap + Escape close + focus return to trigger), Tabs (Arrow keys), Menus (Arrow/Home/End/Escape), Comboboxes, and Disclosures.
- [ ] **5. WCAG 2.2 Delta Criteria Verification:**
  - **2.5.7 Dragging Movements:** Confirm every drag/reorder/slider has a single-pointer click/button alternative.
  - **2.5.8 Target Size (Minimum):** Confirm ≥ 24×24 CSS px (or spacing exception) for all targets.
  - **3.2.6 Consistent Help**, **3.3.7 Redundant Entry**, and **3.3.8 Accessible Authentication** (never block password-manager paste or autofill; avoid cognitive-function login puzzles).
- [ ] **6. Zoom, Text Spacing & Reduced Motion Verification:** Test 200% zoom (1.4.4, noting Firefox's 300% cap on fluid `clamp()`), 320 px reflow (1.4.10), WCAG 1.4.12 text-spacing overrides (1.5× line-height, 2× paragraph gap, 0.12× letter, 0.16× word), and `prefers-reduced-motion: reduce`.
- [ ] **7. Remediate & Re-Verify:** Fix root causes with native HTML first (ARIA only where HTML lacks semantics), then re-run both automated checks and keyboard walkthrough.

## Relevant Skills
- **Upstream & Collaborating:** `ui-design` (dual WCAG/APCA palette), `design-system` (accessible primitive contracts), `responsive-design` (320 px reflow & touch targets), `interaction-design` (reduced motion).
- **Downstream & Verification:** `frontend-ui` (code remediation), `ui-review` & `ui-release-gate` (full QA sign-off), `@ui-auditor` (independent verification).

## Decision Criteria
- **First Rule of ARIA:** Never recreate native `<button>`, `<a>`, `<dialog>`, `<details>`, or `<input>` with `<div>` + ARIA.
- **Live Regions:** Announce form errors, toasts, and async completions with `aria-live="polite"` (reserve `role="alert"` strictly for urgent interruptions).
- **Accessible Names:** Confirm visible label text appears inside the programmatic accessible name (SC 2.5.3 Label in Name) for voice-control users.

## Gotchas
- **Trap:** Relying on third-party accessibility overlay widgets instead of fixing root markup/ARIA defects. **Fix:** Remediate semantic HTML, focus, contrast, and APG keyboard behavior directly in source code.
- **Trap:** Declaring "100% accessible" after a zero-violation `axe-core` or Lighthouse 100 score. **Fix:** Explicitly state automated scans cover ~57% of defects and report the live keyboard, focus-obscured, and ARIA APG checks performed for the remaining ~43%.
- **Trap:** Putting `aria-hidden="true"` on an element with focusable children, creating invisible tab stops. **Fix:** Apply the HTML `inert` attribute (or `display: none`) to background subtrees behind open modals/drawers.

## Expected Outputs
An Accessibility Audit & Remediation Report sorted by severity (Critical / Serious / Moderate / Minor) mapping each finding to: WCAG 2.2 Success Criterion, `file:line`, Root Cause, Concrete Fix, and Verification Method (Automated vs. Manual Keyboard/Browser).

## Validation & Completion Criteria
- Zero automated `axe-core` critical/serious violations on tested routes.
- Full keyboard walkthrough succeeds from skip link through footer and every modal/menu/form with visible, non-obscured focus.
- All six WCAG 2.2 AA delta criteria (2.4.11, 2.5.7, 2.5.8, 3.2.6, 3.3.7, 3.3.8) explicitly verified.

## Non-Use Conditions
- **Do NOT Use When:** Setting visual brand styling (`ui-design`), tuning Core Web Vitals (`ui-performance`), or running a general visual QA pass (`ui-review`).
