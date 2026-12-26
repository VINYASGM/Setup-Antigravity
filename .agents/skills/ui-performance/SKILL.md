---
name: ui-performance
description: >-
  Profiles and optimizes frontend Core Web Vitals (LCP, INP, CLS), JS/image/font budgets, and 4 GB RAM low-end mobile responsiveness. Use when UI feels slow or CWV fails; use performance-debugging for backend/CPU bottlenecks.
disable-slash-command: false
---

# UI Performance Skill

## Purpose
Ensure interfaces load fast, respond crisply to taps/clicks, and stay visually stable on four-year-old 4 GB RAM budget smartphones and congested, high-latency mobile networks—not just developer workstations.

## Non-Negotiable Checklist (Include in Output)
- **4 GB RAM Mobile Baseline:** Explicitly evaluate against a 4 GB RAM budget Android profile (4× CPU slowdown, throttled 4G) alongside desktop.
- **CWV & Asset Budgets:** Target LCP ≤ 2,500 ms, INP ≤ 200 ms, CLS ≤ 0.10 (aim 0.00), and compressed JS < 365 KB (< 150–200 KB first-party).
- **Profile Before Blaming Backend:** Decompose LCP subparts and Long Tasks (> 50 ms) on production builds before attributing latency to backend/DB.

## Invocation
- Autonomous when optimizing Core Web Vitals, bundle sizes, images, fonts, long tasks, or low-end device speed.
- Explicit slash command: `/ui-performance [URL, build output, or route]`.

## Required Inputs
- Project repository and production build command, plus running preview/production URL (never benchmark dev-mode unminified builds as final numbers).

## Execution Procedure
Read `.agents/references/performance-checklist.md` before establishing budgets or editing assets.
- [ ] **1. Measure Production Build First (No Blind Micro-Optimizations):**
  - Build the production bundle and inventory compressed (gzip/brotli) sizes for every JS chunk, CSS file, font, and hero image.
  - Using `/browser` (Chrome DevTools MCP) or project Lighthouse/Playwright tooling, profile the production preview under simulated mobile throttling (Moto G Power class: 4× CPU slowdown, throttled 4G ~1.6 Mbps / 150 ms RTT) alongside desktop. Record baseline LCP, INP, CLS, Long Tasks, DOM node count, and total transfer KB.
- [ ] **2. Diagnose & Optimize LCP (Target ≤ 2,500 ms P75):**
  - Break LCP into its 4 subparts (TTFB, Resource Load Delay, Resource Load Duration, Element Render Delay).
  - Ensure the single LCP image is a static `<img>` in initial HTML (never CSS `background-image` or JS-injected), has `fetchpriority="high"`, and never has `loading="lazy"`.
  - Serve AVIF with WebP and JPEG fallback via `<picture>` or image CDN, sized cleanly with `srcset`/`sizes` (keep mobile hero ≤ 100–200 KB).
  - Remove render-blocking synchronous `<script>` tags (defer/ESM) and CSS `@import` chains.
- [ ] **3. Diagnose & Eliminate CLS (Target ≤ 0.10, Ideal 0.00):**
  - Set explicit `width`, `height`, and CSS `aspect-ratio` on every image, video, embed, and dynamic/ad slot.
  - Self-host ≤ 2 WOFF2 font families (subsetted or variable), preload critical fonts before CSS (`crossorigin`), set `font-display: swap` (or `optional` for body copy on content sites), and match fallback metrics with `size-adjust`, `ascent-override`, and `descent-override`.
  - Never insert banners or pop-ins above visible content without user interaction.
- [ ] **4. Diagnose & Optimize INP (Target ≤ 200 ms P75) & 4 GB RAM Headroom:**
  - Prune unused JavaScript (aim well under 365 KB total compressed JS; strict target < 150–200 KB first-party). Audit third-party scripts and defer non-critical widgets until interaction or viewport visibility.
  - Break long tasks (> 50 ms) using `scheduler.yield()` (with `setTimeout(..., 0)` fallback for older browsers) inside heavy handlers or batch loops.
  - Apply `content-visibility: auto` + `contain-intrinsic-size` on offscreen sections; virtualize lists > 50 items; avoid interleaved DOM layout reads/writes.
  - Cap DOM size and strip continuous full-screen `backdrop-filter` blurs, stacked heavy `box-shadow`s, or idle WebGL/canvas loops that throttle budget mobile GPUs.
- [ ] **5. Re-Measure After Each Major Fix:** Fix the largest byte or millisecond contributor first, re-run the identical throttled profile, and verify zero regressions.

## Relevant Skills
- **Upstream & Collaborating:** `frontend-ui` (code-level fixes), `interaction-design` (0 KB CSS/WAAPI motion budget), `responsive-design` (`srcset`/`sizes` & mobile layout).
- **Downstream & Verification:** `ui-review` & `ui-release-gate` (final CWV gate), `@ui-auditor` (independent audit).

## Decision Criteria
- **Fix Order:** Always address the largest single bottleneck first (hero image weight/discovery, render-blocking script/font, or heavy JS dependency).
- **Third-Party Gate:** Disclose compressed KB weight and main-thread impact before adding any analytics, widget, or SDK.
- **Critical CSS Restraint:** Only inline critical CSS when stylesheets provably block LCP past target; avoid fragile manual critical CSS that breaks caching or shifts layout.

## Gotchas
- **Trap:** Profiling `npm run dev` (unminified HMR bundles) and optimizing dev-only bottlenecks. **Fix:** Always run a production build + preview server before recording performance numbers.
- **Trap:** Applying `loading="lazy"` globally to every `<img>`, accidentally delaying the above-the-fold LCP hero. **Fix:** Explicitly exclude the hero LCP image and add `fetchpriority="high"`.

## Expected Outputs
A UI Performance Audit & Optimization Report showing:
- Asset Weight Inventory (compressed JS, CSS, Fonts, Images, Third-Party KB)
- Before vs. After Throttled Mobile & Desktop Metrics (LCP, INP, CLS, Long Tasks)
- Prioritized Fixes Applied (`file:line`) and Remaining External/Server Constraints

## Validation & Completion Criteria
- Production throttled mobile test achieves LCP ≤ 2.5 s, INP ≤ 200 ms, and CLS ≤ 0.10 (or documents exact server/third-party blockers outside repo control).
- Zero images missing explicit `width`/`height`; LCP image has `fetchpriority="high"` and no `loading="lazy"`.
- Compressed bundle inventory is explicitly reported alongside each dependency's justification.

## Non-Use Conditions
- **Do NOT Use When:** Profiling backend/DB/CPU bottlenecks (`performance-debugging`) or visual styling (`ui-design`).
