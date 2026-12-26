# Responsive & Mobile Ergonomics Reference

Load this guide on demand from `responsive-design` and `ui-release-gate`.

## 1. Standard Audit Viewports
Inspect interfaces across these five representative viewports (minimum 360 px + 1280 px on every UI change; all five on responsive audits and release gates):
- **320×568** — WCAG 2.2 SC 1.4.10 Reflow floor (equivalent to 1280 px at 400% zoom).
- **360×800** — Global budget Android smartphone baseline.
- **390×844** — Standard modern iOS smartphone viewport.
- **768×1024** — Portrait tablet / split-screen laptop breakpoint.
- **1280×800 & 1440×900** — Laptop and desktop viewports (verify `max-width` container restraint, e.g., 1280px–1440px).

## 2. Touch Targets, Spacing & Thumb-Zone Ergonomics
- **Hit Target Sizes**:
  - WCAG 2.2 AA Legal Floor: **24×24 CSS px** (SC 2.5.8).
  - Apple HIG Minimum: **44×44 pt**.
  - Material Design 3 Minimum: **48×48 dp** (comfortable thumb button height: 48–56 dp).
- **Adjacent Target Gap**: Minimum **8 px** separation to prevent mis-taps. Pad hit areas around 20–24 px icons transparently rather than shrinking clickable boxes.
- **One-Handed Thumb Zones** (49% of mobile usage per Steven Hoober's field observations):
  - Bottom 18% (Always-Accessible Nav / Sticky CTA): Bottom tab bar (3–5 primary destinations max) or sticky primary checkout/save CTA.
  - Lower-Middle 55–82% (Natural Arc): Primary interactive controls, cards, key actions.
  - Middle 30–55% (Stretch Zone): Secondary filters, content cards.
  - Top 30% (Hard Reach): Titles, read-only status headers, infrequent or destructive settings.
- **Safe Areas & Scroll Isolation**:
  - Use `env(safe-area-inset-top|bottom|left|right)` on fixed bars and full-bleed mobile layouts (notches, home indicators, 3-button Android nav bars).
  - Apply `overscroll-behavior: contain` inside modals, drawers, and bottom sheets.
  - Preserve mobile pull-to-refresh; only set `overscroll-behavior: none` on `html` inside `@media (pointer: fine)`.

## 3. Modern Baseline CSS Layout Patterns
- **Viewport Units (`svh` vs. `dvh`)**: Use `min-height: 100svh` for static heroes/layouts so hiding/showing mobile browser bars does not cause mid-scroll height jumps. Reserve `dvh` only when intentional dynamic resizing is desired.
- **Container Queries**: Set `container-type: inline-size` on layout wrappers (never on intrinsic-width inline buttons) and style adaptive cards via `@container (min-width: 28rem)` and `cqi` units.
- **Fluid Grids & Subgrid**: Prefer `grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr))` over complex breakpoint math; use `grid-template-rows: subgrid` (remembering explicit `grid-row: span N` on the child) to align card headings and footers cleanly.
- **Logical Properties**: Use `padding-inline`, `margin-block`, `inset-inline-start` consistently for RTL readiness; never mix physical and logical shorthands on the same property axis.

## 4. Accessible Fluid Typography (`clamp()`) Zoom Formula
Pure `vw` text fails WCAG 1.4.4 because browser zoom shrinks CSS viewport width by the same factor it enlarges pixels, canceling out growth.
- Always use `rem` (never `px`) for min, max, and the intercept inside `clamp(min, slope + intercept, max)`.
- Never set a fixed `px` font-size on `html` (respect browser default font size).
- Keep `max <= 2.5 * min` so text reliably reaches 200% effective size up to 500% zoom on modern browsers (still test manually in Firefox, which caps zoom at 300%, and at 200% zoom directly).
- Keep body copy nearly fixed (`1rem` to `1.125rem`); reserve wider fluid scaling for display headings.
- Example (36 px at 600 px viewport → 52 px at 1400 px viewport; ratio 1.44× <= 2.5×):
  ```css
  font-size: clamp(2.25rem, 2vw + 1.5rem, 3.25rem);
  ```
