---
trigger: glob
globs: "*.tsx, *.jsx, *.vue, *.svelte, *.astro, *.html, *.css, *.scss"
description: Hard technical UI/UX, accessibility, modern CSS, form, and performance invariants enforced whenever editing frontend interface files.
---

# Frontend UI Craft Invariants

Apply these enforceable rules whenever creating or editing UI templates, components, or stylesheets:

## Semantics & Interaction
- Use `<button type="button|submit">` for actions and `<a href="...">` (or router `<Link>`) for navigation. Never attach click handlers to `<div>` or `<span>`.
- Every icon-only button requires a clear `aria-label`. Decorative icons and SVGs require `aria-hidden="true"`. Stick to the repository's single existing icon system rather than mixing packs.
- Never disable browser zoom (`user-scalable=no` or `maximum-scale=1`).
- Never remove focus rings (`outline: none` / `outline-none`) without a high-contrast `:focus-visible` replacement (≥ 3:1 contrast, ≥ 2 px ring).
- Add `scroll-margin-top` to anchor targets and scroll containers so sticky headers never obscure focused elements (WCAG 2.2 SC 2.4.11).
- Never block pasting (`onPaste` with `preventDefault` is banned).

## Layout, Typography & CSS
- Prefer `min-height: 100svh` (not `100vh` or unchecked `100dvh`) for static full-viewport sections to prevent mobile address-bar jump; apply `env(safe-area-inset-*)` on full-bleed fixed bars.
- Apply `min-width: 0` on flex/grid children containing truncating text; prevent horizontal overflow (`scrollWidth <= clientWidth`).
- Use `rem` (never `px`) inside fluid `clamp()` font sizes, keep `max <= 2.5 * min` so text scales to 200% under browser zoom, and never set a fixed `px` font-size on `html`.
- Apply `font-variant-numeric: tabular-nums` to numeric tables, prices, timers, and KPIs; use `text-wrap: balance` on headings.
- Set `color-scheme: dark` on `:root`/`html` for dark themes and style native `<select>` options explicitly.

## Forms, Media & Performance
- Pair every form control with a persistent visible `<label>` (never placeholders as labels), appropriate `type`, `inputmode`, `autocomplete`, and `aria-describedby` + `aria-live="polite"` error messaging.
- Set explicit `width` and `height` (and CSS `aspect-ratio` where fluid) on every `<img>`, `<video>`, and `<iframe>` to prevent CLS.
- Apply `fetchpriority="high"` and never `loading="lazy"` to the single above-the-fold LCP image; apply `loading="lazy"` to below-the-fold images.
- Never write `transition: all`. Animate only `transform` and `opacity`, keep UI transitions `< 300ms` with `ease-out`, gate hover effects with `@media (hover: hover) and (pointer: fine)`, and provide a `@media (prefers-reduced-motion: reduce)` override.
