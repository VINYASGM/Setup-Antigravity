---
name: responsive-design
description: >-
  Architects and audits mobile-first fluid layouts, @container queries, touch targets, thumb-zone nav, safe-area insets, and 320–1280+ px behavior. Use for overflow/reflow issues; not for brand direction (ui-design) or CWV tuning (ui-performance).
disable-slash-command: false
---

# Responsive Design Skill

## Purpose
Guarantee ergonomic, overflow-free layouts across budget smartphones (320–360 px), standard phones (390 px), tablets, laptops, and desktops using mobile-first fluid CSS, container queries, and touch-first ergonomics.

## Invocation
- Autonomous when designing mobile layouts, fixing breakpoints, checking overflow, or adapting components across screen sizes.
- Explicit slash commands:
  - `/responsive-design build [component or page]`
  - `/responsive-design audit [URL or path]`
  - `/responsive-design optimize [URL or path]`

## Required Inputs
- Target component/page source files or running local URL.
- Existing breakpoint tokens (if defined in Tailwind/CSS config).

## Execution Procedure
Read `.agents/references/responsive-design-guide.md` before choosing breakpoints or auditing viewports.
- [ ] **1. Inspect Existing Breakpoints & Viewport Meta:** Verify `<meta name="viewport" content="width=device-width, initial-scale=1">` (flag any `user-scalable=no` or `maximum-scale=1` as a P0 defect).
- [ ] **2. Apply Mobile-First & Content-Driven Layouts:** Build base styles for 360 px portrait first, then expand with CSS Grid (`auto-fit`/`minmax()`), CSS Subgrid for cross-card alignment, and `@container` queries (`container-type: inline-size`) for reusable components. Never use fragile flexbox percentage `calc()` math. Ensure semantic single-column fallback works cleanly on older browsers.
- [ ] **3. Enforce Viewport Stability & Safe Areas:** Use `min-height: 100svh` (never `100vh`) for static full-height heroes so mobile address bars do not cause layout jump; reserve `dvh` for intentional dynamic chrome. Apply `padding-bottom: max(1rem, env(safe-area-inset-bottom))` on fixed bottom bars and full-bleed layouts.
- [ ] **4. Enforce Touch Targets & Thumb-Zone Ergonomics:**
  - Every interactive touch control must target ≥ 44×44 pt (iOS) / ≥ 48×48 dp (Android) hit area (padding transparently around 20–24 px icons) with ≥ 8 px spacing between adjacent targets, and never drop below the 24×24 CSS px WCAG 2.2 AA floor.
  - Place primary mobile navigation (≤ 5 tabs) and primary CTAs in the bottom natural thumb zone; keep rare/destructive actions out of accidental tap zones.
  - Set `touch-action: manipulation` on interactive controls to remove tap delay.
- [ ] **5. Adapt Dense Desktop Patterns Properly:** Convert multi-column tables on narrow screens into stacked cards, pinned-column horizontal scroll containers with explicit scroll affordances, or priority-column views—never squished unreadable columns.
- [ ] **6. Verify Fluid Type & Reflow (WCAG 1.4.4 & 1.4.10):** Confirm zero two-dimensional scrolling at 320 CSS px width (1280 px at 400% zoom) and verify text resizes cleanly to 200% without clipping or overlap.
- [ ] **7. Execute Multi-Viewport Browser Verification:** Using the built-in browser or `/browser`, inspect 320×568, 360×800 (budget Android), 390×844 (standard iOS), 768×1024 (tablet), and 1280×800 / 1440×900 (desktop). Verify `document.documentElement.scrollWidth <= window.innerWidth`, touch target rects, and mobile nav drawer/tab transitions, saving proof screenshots.

## Relevant Skills
- **Upstream:** `information-architecture` (mobile/desktop navigation model), `ui-design` (type scale & grid system).
- **Collaborating & Downstream:** `frontend-ui` (CSS implementation), `accessibility-audit` (WCAG 1.4.10 Reflow & 2.5.8 Target Size), `ui-review` (visual verification), `ui-release-gate` (final viewport gate).

## Decision Criteria
- **Component vs. Page Adaptation:** Use `@container` queries for cards, widgets, and sidebars driven by parent width; use `@media` queries for page-level shells and navigation chrome.
- **Hover vs. Touch:** Gate hover-only reveals and transforms behind `@media (hover: hover) and (pointer: fine)`. Critical actions must never require hover to discover.
- **Mobile Form Parity:** Single-column mobile forms with top-aligned labels and explicit `inputmode`/`type` attributes so virtual keypads match field types without obscuring labels.

## Gotchas
- **Trap:** Putting `container-type: inline-size` on an inline-block button or shrink-wrapped element. **Fix:** Size containers cannot compute intrinsic width from children on the queried axis—apply `container-type: inline-size` strictly to parent-filled layout wrappers.
- **Trap:** Testing only 390 px iPhones while missing horizontal overflow at 320–360 px on budget Android phones. **Fix:** Always audit at 320 px and 360 px and set `min-width: 0` + `overflow-wrap: anywhere` where long tokens appear.

## Expected Outputs
- **Build/Optimize Mode:** Refactored mobile-first responsive CSS/components + multi-viewport verification evidence.
- **Audit Mode:** Responsive Audit Report listing per-viewport pass/fail status, horizontal overflow offenders (`file:line`), undersized touch targets (< 44 px / < 24 px), reflow failures, and screenshot artifacts.

## Validation & Completion Criteria
- `scrollWidth <= clientWidth` verified live at 320 px, 360 px, 390 px, 768 px, and 1280 px.
- Zero interactive controls below 24×24 px; primary mobile controls ≥ 44–48 px with ≥ 8 px separation.
- Mobile navigation opens, closes, manages/restores focus cleanly, and clears OS safe-area insets.

## Non-Use Conditions
- **Do NOT Use When:** Setting visual brand direction (`ui-design`) or tuning Core Web Vitals (`ui-performance`).
