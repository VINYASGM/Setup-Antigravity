---
name: ui-polish
description: >-
  Pre-release craftsmanship pass for micro-typography, optical alignment, copy precision, dark-mode fidelity, state completeness, and edge-case content. Use when functionally complete; not for IA changes or major refactors.
disable-slash-command: false
---

# UI Final Polish Skill

## Purpose
Elevate a functionally complete interface from "working" to crisp, disciplined, production-grade craft by closing subtle typographic, optical, copy, state, and edge-case gaps.

## Invocation
- Explicit slash command: `/ui-polish [route, screen, or component path]`.

## Required Inputs
- Functionally implemented UI and running local preview.
- `DESIGN.md` (if present).

## Execution Procedure
Read `.agents/references/ui-principles.md` and `.agents/references/visual-quality-checklist.md`.
- [ ] **1. Micro-Typography & Copy Pass:**
  - Replace ASCII `...` with real ellipsis `…` (including loading labels like `"Saving…"`), straight quotes with curly quotes in prose, and add non-breaking spaces in units/shortcuts (`10&nbsp;MB`, `⌘&nbsp;K`).
  - Apply `font-variant-numeric: tabular-nums` to changing numbers, timestamps, KPIs, and table columns; add `text-wrap: balance` to multi-line headings.
  - Tighten button and status copy: active voice, specific verbs ("Delete API Key", not "Submit"), verb continuity across trigger → confirmation → toast, and zero filler buzzwords.
- [ ] **2. Optical Alignment & Spatial Rhythm Pass:**
  - Verify icons align optically with adjacent text baselines and button padding accounts for asymmetric icon weights.
  - Check consistent spacing scale rhythm across sibling cards, section breaks, and nested corner radii (inner radius = outer radius minus padding).
  - Verify borders and hue-tinted shadows look balanced in light and dark modes (check `color-scheme: dark`, `<meta name="theme-color">`, and native `<select>` colors).
- [ ] **3. Edge-Case Content Stress Test:** Test very long names/titles (40–100+ chars), empty strings/zero counts, 0-item lists, 1-item lists, and 50+ item lists. Confirm clean `truncate`/`line-clamp` with `min-w-0`, zero broken grids, and intentional empty states.
- [ ] **4. Micro-Interaction & Focus Refinement:** Verify crisp `< 200ms ease-out` hover/active states gated by `@media (hover: hover) and (pointer: fine)`, clear `:focus-visible` rings unobstructed by overflow clipping, and smooth `prefers-reduced-motion` fallback.
- [ ] **5. Live Visual Confirmation:** Capture final desktop (1280 px) and mobile (360 px) screenshots in built-in browser or `/browser`, verifying zero console errors and crisp rendering.

## Relevant Skills
- **Upstream:** `frontend-ui`, `ui-refactor`, `ui-review`.
- **Collaborating & Downstream:** `interaction-design` (tactile transitions), `ui-release-gate` (final release sign-off).

## Decision Criteria
- **Polish Does Not Alter Scope:** Never rearrange IA, add features, or swap component libraries during a polish pass.
- **Restraint Test:** If a visual flourish (glow, badge, animation) does not improve scannability or state clarity, remove it.

## Gotchas
- **Trap:** Clipping `:focus-visible` outlines inside `overflow: hidden` card containers. **Fix:** Use `outline-offset` inside bounds, inset box-shadow focus rings, or `overflow: clip` with appropriate padding so focus rings remain 100% visible.

## Expected Outputs
- Focused, minimal diff refining typography, optical spacing, copy, states, and dark-mode details.
- Concise changelog of craftsmanship improvements + final screenshot artifacts.

## Validation & Completion Criteria
- Zero clipped focus rings, broken long-string layouts, or ASCII copy blemishes.
- Both light and dark themes (if supported) verified visually in browser.
- Typecheck, lint, and tests remain green.

## Non-Use Conditions
- **Do NOT Use When:** Redesigning information architecture (`information-architecture`) or executing major structural refactors (`ui-refactor`).
