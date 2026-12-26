---
name: design-system
description: >-
  Creates, documents, and audits W3C DTCG 2025.10 design tokens, 3-tier token architecture, component state matrices, and drift audits. Use for tokens or theming; not for art direction (ui-design) or one-off pages (frontend-ui).
disable-slash-command: false
---

# Design System Skill

## Purpose
Establish a single source of truth for design tokens, component APIs, icon consistency, interaction states, and usage documentation—and systematically detect visual or token drift across existing codebases.

## Invocation
- Autonomous when building tokens, component libraries, themes, or checking style consistency.
- Explicit slash commands:
  - `/design-system bootstrap` — Create a new DTCG 2025.10 token system and core primitives.
  - `/design-system evolve [component]` — Add or standardize a component with full state coverage.
  - `/design-system audit-consistency [path]` — Scan codebase for hardcoded colors/spacing, duplicate components, mixed icon sets, and token drift.

## Required Inputs
- Existing repository styling setup (Tailwind v4 `@theme`, CSS custom properties, CSS Modules, Style Dictionary, Sass, etc.) and `DESIGN.md`.
- Target mode (`bootstrap`, `evolve`, or `audit-consistency`).

## Execution Procedure
Read `.agents/references/design-tokens-dtcg-guide.md` before creating tokens or auditing drift.

### Mode A: Bootstrap or Evolve
- [ ] **1. Detect Existing System & Primitives:** Inspect `package.json`, `components.json` (e.g., shadcn/ui on Base UI, Radix, or React Aria), Tailwind v4 `@theme`, CSS variable files, and existing icon packages. Never mix competing UI libraries or multiple icon libraries in one tree.
- [ ] **2. Structure Three-Tier W3C DTCG 2025.10 Tokens:**
  - **Tier 1 (Primitive):** Raw scales (`color.slate.900`, `space.4`, `radius.md`) using `$type`, `$value`, explicit `colorSpace: "oklch"` for colors, and `{ value, unit }` for dimensions. Components never reference primitives directly.
  - **Tier 2 (Semantic):** Purpose-named aliases (`color.text.primary`, `color.surface.raised`, `color.action.primary`, `color.border.subtle`) referencing primitives via `"{path.to.token}"` with clear `$description` intent. Light/dark/brand theming resolves exclusively here.
  - **Tier 3 (Component — Optional):** Add only when a component genuinely diverges from semantic tokens (e.g., `button.primary.bg`).
- [ ] **3. Compile Preserving CSS Custom Property Aliases:** Output CSS variables keeping `var(--primitive)` chains (e.g., `--color-action-primary: var(--color-blue-600);`) inside `@layer tokens` or Tailwind v4 `@theme` for DevTools traceability.
- [ ] **4. Define Component State, Icon & Variant Contracts:** Every interactive primitive must explicitly cover all 8 states: Default, Hover (`pointer: fine`), Focus-Visible, Active/Pressed, Disabled (with non-color cues), Loading/Busy, Error/Invalid, and Selected/Checked (where applicable). Standardize icon sizes (e.g., 16/20/24 px) and stroke weights from one tree-shaken SVG icon source.
- [ ] **5. Document Usage Guidelines:** Provide concise docs covering Anatomy, Props/Variants, Allowed Compositions, Accessibility Contract (ARIA/keyboard), and Do/Don't misuse rules.

### Mode B: Consistency Audit (`audit-consistency`)
- [ ] **1. Inventory Drift:** Scan target directories for hardcoded hex/rgb/hsl colors outside token files, off-scale spacing values, duplicate button/input/modal implementations, mixed icon packs, inconsistent radii/shadows, and mismatched typography classes.
- [ ] **2. Verify Contrast Across Theme Pairs:** Check every semantic foreground/background pair against WCAG 2.2 AA and APCA targets across light and dark modes.
- [ ] **3. Prioritize Consolidation Plan:** Output a `file:line` findings table ranked by Blast Radius (`Primitive Token Drift -> Duplicate Core Components -> Local One-Off Overrides`) with concrete replacement tokens/components.

## Relevant Skills
- **Upstream:** `ui-design` (`DESIGN.md` visual contract).
- **Collaborating & Downstream:** `@design-token-architect` (parallel token audits), `frontend-ui` (component consumption), `accessibility-audit` (ARIA & contrast verification), `ui-refactor` (codebase drift cleanup).

## Decision Criteria
- **Name by Purpose, Not Appearance:** Use `color.text.danger`, never `color.text.red`.
- **Honor Official Packages:** Compose existing headless primitives (Base UI, Radix, React Aria) or established system packages instead of hand-rolling fragile duplicates.
- **Avoid Over-Tokenization:** Reject redundant 1-to-1 component tokens that add maintenance overhead without real behavioral divergence.

## Gotchas
- **Trap:** Using `opacity: 0.5` on text to simulate muted colors, which degrades contrast unpredictably across surfaces. **Fix:** Define opaque OKLCH semantic ink tokens verified on every target surface.
- **Trap:** Flattening aliases during CSS output. **Fix:** Preserve `var()` chains from component → semantic → primitive.

## Expected Outputs
- **Bootstrap/Evolve:** DTCG 2025.10 token files (`tokens/*.tokens.json`), compiled CSS custom properties / `@theme` layer, component specification & state matrix, and concise component documentation.
- **Audit Mode:** Structured UI Consistency Audit Report (`file:line` violations, duplicate component inventory, and prioritized migration plan).

## Validation & Completion Criteria
- Token JSON complies with W3C DTCG 2025.10 (`$`-prefixed spec keys, structured values, valid `{alias}` paths).
- Zero UI components directly reference Tier 1 primitive tokens.
- Every documented interactive component specifies all required states including `:focus-visible` and non-color disabled cues.
- Consistency audits cite exact `file:line` paths and concrete replacement tokens before any edits begin.

## Non-Use Conditions
- **Do NOT Use When:** Setting art direction or typography hierarchy (`ui-design`) or building one-off pages (`frontend-ui`).
