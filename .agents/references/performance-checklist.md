# Core Web Vitals & Low-End Device Performance Reference

Load this guide on demand from `ui-performance`, `interaction-design`, and `ui-release-gate`.

## 1. Core Web Vitals & Low-End Hardware Budgets (75th Percentile)
Profile production builds under Moto G Power / 4 GB RAM emulation: **4× CPU slowdown + throttled 4G** (~1.6 Mbps download, 150 ms RTT).

| Metric / Resource | Good Target | Poor / Fail Threshold | Engineering Budget Notes |
| :--- | :--- | :--- | :--- |
| **LCP (Loading)** | <= 2,500 ms | > 4,000 ms | Subpart guide: TTFB ~40%, Load Delay < 10%, Load Duration ~40%, Render Delay < 10%. |
| **INP (Interactivity)** | <= 200 ms | > 500 ms | Chunk work every ~50 ms; avoid long tasks (median mobile suffers 14 vs. 3 desktop). |
| **CLS (Visual Stability)** | <= 0.10 (aim 0.00) | > 0.25 | Reserve all image/embed/font/dynamic box space before bytes arrive. |
| **Total Compressed JS** | <= 150–250 KB | > 365 KB ceiling | 365 KB upper mobile 3 s budget ceiling; watch 3P scripts (median 375 KB on mobile). |
| **Hero LCP Image** | <= 100–180 KB | > 250 KB | Serve AVIF (WebP/JPEG fallback), sized to viewport via `srcset`/`sizes`. |
| **Web Fonts** | <= 2 WOFF2 files | > 110 KB total | Self-hosted, subsetted/variable, preloaded before CSS, metric-matched fallback. |

## 2. LCP, CLS & INP Optimization Checklist
- **Images & Media**:
  - Single above-the-fold LCP image: static `<img>` in initial HTML, `fetchpriority="high"`, explicit `width` + `height`, never `loading="lazy"`, never a CSS `background-image`.
  - Below-the-fold images: `loading="lazy"`, explicit `width`/`height` + `aspect-ratio`, AVIF/WebP (quality ~75) with JPEG fallback in `<picture>`.
  - Replace heavy animated GIFs with muted looping H.264/WebM `<video autoplay muted loop playsinline>` plus a static poster fallback (paused under `prefers-reduced-motion`).
- **Fonts (Zero Font-Swap CLS)**:
  - Self-host WOFF2 files with `<link rel="preload" as="font" type="font/woff2" crossorigin>` before stylesheets.
  - Set `font-display: swap` (or `optional` for body copy where zero shift is mandatory).
  - Define metric-matched fallback `@font-face` using `size-adjust`, `ascent-override`, `descent-override`, and `line-gap-override`.
- **Main Thread & Memory (4 GB RAM Safe)**:
  - Yield during heavy synchronous loops every ~50 ms:
    ```js
    const yieldToMain = () => globalThis.scheduler?.yield ? scheduler.yield() : new Promise(r => setTimeout(r, 0));
    ```
  - Add `content-visibility: auto` + `contain-intrinsic-size` to offscreen page sections; virtualize lists > 50 complex rows.
  - Batch DOM reads (`getBoundingClientRect`, `offsetHeight`) separately from DOM writes to prevent layout thrashing.
  - Avoid full-screen continuous `backdrop-filter: blur()` stacks and unthrottled scroll listeners on mobile GPUs.

## 3. Animation Tool Bundle Size Decision Ladder
*(Independent esbuild 0.28.2 benchmark, decimal KB, excluding React/react-dom)*

| Tool / Entry Point | Minified Raw | Gzip | Brotli | When to Choose |
| :--- | :--- | :--- | :--- | :--- |
| CSS Transitions / Keyframes | 0 B | 0 B | 0 B | Default. UI state changes, hover/press, simple reveals. |
| Web Animations API (WAAPI) | 0 B | 0 B | 0 B | Dynamic runtime coordinates or programmatic pause/finish control. |
| `motion/mini` (WAAPI) | 8.41 KB | 3.35 KB | 3.05 KB | Concise WAAPI ergonomics at minimal byte cost. |
| GSAP Core (`gsap.to`) | 70.70 KB | 27.68 KB | 25.03 KB | Complex multi-step timelines or SVG morph/sequencing. |
| `motion/react`: `LazyMotion` + `m` (`domAnimation`) | 86.21 KB | 31.22 KB | 28.37 KB | React exit animations (`AnimatePresence`) and layout transitions. |
| GSAP Core + `ScrollTrigger` | 115.25 KB | 45.28 KB | 40.72 KB | Justified editorial scroll scrubbing/pinning (prefer CSS scroll timelines when progressive). |
| `motion/react`: `motion.div` | 134.66 KB | 45.35 KB | 40.57 KB | Avoid unless full feature set is actively required; prefer `LazyMotion`. |
