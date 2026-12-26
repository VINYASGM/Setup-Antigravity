# W3C Design Tokens (DTCG 2025.10), OKLCH Contrast, and `DESIGN.md` Contract

Load this guide on demand from `ui-design`, `design-system`, and `design-decisions-protocol`.

## 1. W3C DTCG 2025.10 Stable Specification Essentials
- **Spec Properties**: Every spec key starts with `$` (`$type`, `$value`, `$description`). Keys without `$` are token or group names. Group-level `$type` inherits to children.
- **Structured Values (No Unparsed Strings)**:
  - Colors use explicit color spaces: `{ "colorSpace": "oklch", "components": [0.62, 0.19, 259] }`.
  - Dimensions use value + unit: `{ "value": 16, "unit": "px" }` or `{ "value": 1, "unit": "rem" }`.
- **Aliases**: Reference tokens with `"{group.subgroup.token}"`. Preserve `var(--token)` chains when compiling CSS.
- **Three-Tier Architecture**:
  - **Primitive** (`tokens/primitive.tokens.json`): Raw scales (`color.slate.950`, `space.4`). Never referenced directly inside UI components.
  - **Semantic** (`tokens/semantic.light.tokens.json`, `semantic.dark.tokens.json`): Purpose-named decisions (`color.text.primary`, `color.surface.canvas`, `color.action.primary`) with `$description` explaining intent. Theme resolution switches here.
  - **Component** (Optional): Only when a component genuinely diverges from semantic defaults.

```json
{
  "color": {
    "$type": "color",
    "brand": {
      "600": {
        "$value": { "colorSpace": "oklch", "components": [0.54, 0.17, 255] },
        "$description": "Primitive brand blue base."
      }
    },
    "action": {
      "primary": {
        "$value": "{color.brand.600}",
        "$description": "Primary interactive fill for high-emphasis CTAs."
      }
    }
  },
  "space": {
    "$type": "dimension",
    "4": { "$value": { "value": 16, "unit": "px" } }
  }
}
```

## 2. Dual Contrast Gating (WCAG 2.2 + APCA)
- **Compliance Gate (Legal Floor — WCAG 2.2 AA):** Normal text ≥ `4.5:1`, large text (≥ 24 px or ≥ 18.6 px bold) and UI components/borders ≥ `3:1`.
- **Readability Gate (Perceptual — APCA):** Body text ≥ `Lc 75` (Lc 90 preferred); display headings ≥ `Lc 60`. Essential for dark mode where polarity-blind WCAG 2 ratios pass unreadable muted grays.
- **OKLCH Adjustment Rule:** When a pair fails contrast, hold hue `H` constant, cap surface chroma `C` low (`<= 0.04–0.06`), and step foreground lightness `L` (darker on light surfaces, brighter on dark surfaces) until **both** WCAG 2.2 AA and APCA targets pass. Verify saturated blues/greens on standard sRGB displays against gamut clipping.

## 3. Project `DESIGN.md` Contract Template

```markdown
# DESIGN.md — [Product Name]

## 1. Product Context & Dials
- **Audience & Primary Task:** [Who uses this and what they finish]
- **Target Constraints:** [e.g., Mobile-first 360px, 4 GB RAM Android, Slow 4G, WCAG 2.2 AA]
- **Dials:** Density: [Airy / Balanced / Dense] | Restraint: [High / Medium] | Motion: [Crisp <200ms]

## 2. Color System (OKLCH + Dual Contrast Verified)

| Semantic Token | Light Value | Dark Value | Intended Pairing & Verified Contrast (WCAG / APCA) |
| :--- | :--- | :--- | :--- |
| `--color-surface-canvas` | `oklch(...)` | `oklch(...)` | Page background |
| `--color-surface-raised` | `oklch(...)` | `oklch(...)` | Elevated cards/dialogs |
| `--color-text-primary` | `oklch(...)` | `oklch(...)` | On canvas: >= 12:1 / Lc 90+ |
| `--color-text-secondary` | `oklch(...)` | `oklch(...)` | On canvas: >= 5.5:1 / Lc 75+ |
| `--color-action-primary` | `oklch(...)` | `oklch(...)` | Button fill w/ `--color-text-on-action` >= 4.5:1 |

## 3. Typography & Spacing Scale
- **Display / Body / Mono Families:** [Font names, self-hosted WOFF2 + fallback metrics]
- **Fluid Scale (`rem`, `max <= 2.5 * min`):** [h1, h2, h3, body, small]
- **Spacing Rhythm:** 4px micro / 8px base (`4, 8, 12, 16, 24, 32, 48, 64 px`); Max content width: `1280px`.

## 4. Component, Elevation & Copy Rules
- **Primitives & Icons:** [Existing component library + single icon set, or native HTML + CSS `@layer`]
- **Elevation Policy:** Hairline borders default; hue-tinted shadow only for popovers/modals.
- **Voice & Copy:** Active voice, specific CTA verbs, zero filler buzzwords, actionable errors.
```
