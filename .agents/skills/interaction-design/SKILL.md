---
name: interaction-design
description: >-
  Designs compositor-only micro-interactions, response-time feedback, spatial transitions, interruptible motion, and prefers-reduced-motion support. Use for animations/skeletons; not for layout grids (responsive-design) or CWV audits (ui-performance).
disable-slash-command: false
---

# Interaction & Motion Design Skill

## Purpose
Make interfaces feel crisp, responsive, and physically coherent through justified micro-interactions and GPU-composited motion—without delaying frequent workflows, inflating JS bundles, or triggering vestibular discomfort.

## Invocation
- Autonomous when designing transitions, micro-interactions, loading feedback, hover/press states, or motion systems.
- Explicit slash command: `/interaction-design [component, transition, or interaction flow]`.

## Required Inputs
- Target component or interaction flow, product temperament (`DESIGN.md`), and existing CSS/animation stack.

## Execution Procedure
Read `.agents/references/performance-checklist.md` (Animation Tool Bundle Size Decision Ladder) before selecting or installing any motion library.
- [ ] **1. Justify Every Motion Decision:** State the concrete functional purpose of each animation: Spatial Continuity (origin/destination), State Feedback (press/toggle confirmation), Hierarchy/Focus, or Latency Masking. Cut decorative motion on frequently used controls.
- [ ] **2. Gate Motion by Usage Frequency:**
  - Keyboard shortcuts, command palettes, 100+/day power actions: **0 ms** (no animation).
  - Frequent actions (tens/day): Ultra-crisp subtle transition (**100–150 ms**).
  - Occasional UI reveals (modals, drawers, tabs): Standard transition (**150–250 ms**).
  - Rare / First-time moments: Up to **300 ms** (exceeding 300 ms requires written justification).
- [ ] **3. Align Feedback to Human Response-Time Thresholds:**
  - **0–100 ms:** Immediate tactile feedback (press scale `0.97`, instant toggle, optimistic UI for reversible mutations).
  - **100 ms–1 s:** Subtle pending state (`aria-busy="true"`, double-submit guard; avoid flashing skeletons on sub-200 ms responses).
  - **1–10 s:** Structure-matched skeleton screen or determinate progress with status text ending in `…` ("Uploading…").
  - **> 10 s:** Determinate progress bar, background status notification, and Cancel control.
- [ ] **4. Select the Lightest Viable Implementation Tool:**
  - Default (0 KB): CSS Transitions / Keyframes (`@starting-style` guarded with `@supports`).
  - Dynamic Runtime Values (0 KB): Web Animations API (`element.animate()`).
  - Lightweight WAAPI Helper (3.35 KB gzip): `motion/mini`.
  - React Unmount/Layout Physics (31.22 KB gzip): `motion/react` using `LazyMotion` + `m` + `domAnimation` (avoid full 45.35 KB `motion.div` unless required).
  - Complex Scrubbed Timelines / SVG (27.68–45.28 KB gzip): GSAP only when sequencing cannot be expressed cleanly in CSS/WAAPI.
- [ ] **5. Enforce Physics, Compositor & Interruption Standards:**
  - Animate only `transform` and `opacity` (never `width`, `height`, `top`, `left`, `margin`, `padding`, and never `transition: all`).
  - Use `ease-out` (or a tuned custom `cubic-bezier`) for entering/exiting UI; never use `ease-in` on user-triggered UI interactions.
  - Anchor popovers, dropdowns, and tooltips to their trigger via `transform-origin`; enter from `scale(0.92–0.97)` + `opacity: 0`, never `scale(0)`.
  - Use interruptible transitions or springs (never restart-from-zero CSS keyframes) on rapidly triggered toasts, toggles, or gestures.
  - Stagger list/group entrances by 30–80 ms (capped total stagger) rather than popping simultaneously or dragging out long cascades.
  - Gate hover motion behind `@media (hover: hover) and (pointer: fine)`.
- [ ] **6. Implement Reduced-Motion Gracefully:** Inside `@media (prefers-reduced-motion: reduce)`, strip spatial movement, scaling, parallax, and decorative loops while retaining crisp opacity/color state transitions (`<= 150ms`) so state changes remain legible.

## Relevant Skills
- **Upstream & Collaborating:** `ui-design` (motion temperament in `DESIGN.md`), `frontend-ui` (component implementation), `ui-performance` (bundle & frame-rate limits), `accessibility-audit` (WCAG 2.2.2 & reduced motion).
- **Downstream:** `ui-polish` (final tactile feel), `ui-review` (live interruption & reduced-motion verification).

## Decision Criteria
- **Asymmetric Timing:** Exits and system acknowledgments snap slightly faster than entrances; deliberate hold/confirm actions animate slower.
- **No Parent CSS Variable Storms:** Never update a CSS variable on a parent container per frame to drive child transforms; animate the child's own transform.
- **Autoplay Safety (WCAG 2.2.2):** Non-essential looping motion > 5 s alongside content must offer pause/stop/hide controls and pause under reduced motion.

## Gotchas
- **Trap:** Animating accordion/modal height with `transition: height 250ms`, dropping frames on low-end mobile CPUs. **Fix:** Prefer compositor `transform`/`opacity` reveals or strictly bounded small-block transitions.
- **Trap:** Leaving `:hover` transforms ungated on touch screens so tapped cards stay visually "stuck" lifted. **Fix:** Wrap all `:hover` motion in `@media (hover: hover) and (pointer: fine)`.

## Expected Outputs
- Compositor-safe CSS/JS interaction implementation with reduced-motion and pointer-capability media queries.
- Motion spec table (Trigger, Properties, Duration, Easing, Reduced-Motion Behavior, Tool & Bundle Cost).

## Validation & Completion Criteria
- Zero `transition: all`, zero `ease-in` UI interactions, zero layout-property animations (`top`/`left`/`width`/`height`).
- All standard UI transitions ≤ 300 ms; keyboard/high-frequency shortcuts have 0 ms latency.
- Toggling OS/DevTools `prefers-reduced-motion: reduce` removes spatial movement while keeping state feedback legible.
- Rapid repeated clicking/toggling interrupts smoothly without snapping or stuck states.

## Non-Use Conditions
- **Do NOT Use When:** Fixing responsive layout grids (`responsive-design`) or profiling Core Web Vitals (`ui-performance`).
