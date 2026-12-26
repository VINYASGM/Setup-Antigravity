---
name: ui-design
description: >-
  Sets visual direction, typography scales, OKLCH palettes with WCAG 2.2/APCA contrast, spacing rhythms, and DESIGN.md contracts. Use for look-and-feel or hierarchy; not for token pipelines (design-system) or UI code (frontend-ui).
disable-slash-command: false
---

# UI Design Skill

## Purpose
Create a distinctive, domain-authentic visual direction and layout system grounded in readability, optical hierarchy, and dual contrast verification—preventing generic template aesthetics.

## Invocation
- Autonomous when asked to design a page, establish visual direction, choose typography/colors, or improve visual hierarchy.
- Explicit slash command: `/ui-design [product, page, or feature]`.

## Required Inputs
- Product domain, audience, and IA outline (or existing codebase styles and `DESIGN.md`).
- Brand constraints (existing logo, brand colors, dark/light mode needs), if any.

## Execution Procedure
Read `.agents/references/ui-principles.md` and `.agents/references/design-tokens-dtcg-guide.md` before proposing visual tokens.
- [ ] **1. Inspect Existing Visual Language:** Check `DESIGN.md`, Tailwind/CSS custom properties, typography, and brand assets. On brownfield projects, align with existing visual identity unless redesign is authorized.
- [ ] **2. Calibrate Product Design Dials:** Explicitly declare three operating parameters matched to the product domain:
  - **Density:** Airy editorial (low) vs. Balanced product UI (medium) vs. Operational cockpit/table (high).
  - **Visual Restraint:** Conservative utility vs. Expressive brand showcase.
  - **Motion Temperament:** Crisp utilitarian vs. Guided spatial transitions.
- [ ] **3. Define Typography System:** Select at most 2 typefaces (e.g., 1 variable sans, or editorial serif + neutral sans, plus monospace if code/data-heavy) matched to the subject. Define a modular scale with fluid `clamp()` bounds strictly satisfying `max <= 2.5 * min` in `rem`, explicit line-heights (1.45–1.6 body; 1.05–1.2 display), and measure limits (55–75 ch for reading prose).
- [ ] **4. Build an Accessible OKLCH Color Palette:** Define neutral surfaces, ink hierarchy (primary/secondary/muted), one deliberate primary accent, and semantic status colors (success, warning, danger, info) in `oklch()`. Verify every text-on-surface and border-on-surface pair against WCAG 2.2 AA (4.5:1 normal text, 3:1 large text & UI controls) AND APCA (Lc 75 body, Lc 60 display), checking dark-mode muted grays closely. Nudge failing colors strictly along OKLCH lightness `L` to preserve hue.
- [ ] **5. Define Spacing, Radius & Elevation Rules:** Establish an 8 px base rhythm (with 4 px micro-steps for compact controls). Separate groups with whitespace or 1 px hairlines by default; use elevated cards only when denoting distinct interactive/grouped records (tint shadows to background hue—never pure black on light surfaces).
- [ ] **6. Compose Page & Section Layouts:** Vary visual rhythm across sections (ban > 2 consecutive split image+text rows; never leave empty filler bento tiles; enforce Hero Stack Discipline: max 1 optional eyebrow, 2-line headline, ≤ 20-word subtext, 1 primary + max 1 secondary CTA).
- [ ] **7. Author or Update `DESIGN.md`:** Document the final visual contract (palette matrix, type scale, layout rules, surface/elevation discipline, copy voice) so downstream skills execute consistently.

## Relevant Skills
- **Upstream:** `ui-research` (user context), `information-architecture` (content & screen structure).
- **Collaborating & Downstream:** `design-system` (DTCG 2025.10 tokens & component APIs), `responsive-design` (viewport adaptation), `frontend-ui` (implementation), `@design-token-architect` (token contrast verification).

## Decision Criteria
- **Color Restraint:** Default to neutral surfaces + one high-contrast domain-appropriate accent. Never default to purple-blue AI glows or saturated brand-on-brand text pairings.
- **Warm Accent Rule:** Never place white text on bright yellow/amber surfaces (~1.7:1 contrast); pair with dark ink text.
- **Typography Craft:** Avoid single-word italic/accent headline gimmicks and tracked-out ALL-CAPS eyebrows above every heading.
- **Real Content First:** Stress-test layouts with realistic short, average, and very long strings.

## Gotchas
- **Trap:** Dark-mode muted grays (e.g., `#8B8B8B` on `#1A1A1A`) that look subtle in design tools but fall below APCA Lc 45. **Fix:** Raise dark-mode secondary ink OKLCH lightness `L` until it clears both 4.5:1 WCAG and Lc 75 APCA.
- **Trap:** Oversized `text-7xl`/`text-8xl` multi-word hero headlines pushing CTAs below the fold. **Fix:** Use 40–60 px display sizing for multi-word headlines; reserve larger display type for 3–5 word headlines.

## Expected Outputs
- Created or updated `DESIGN.md` visual contract.
- Verified Color Pairing Matrix (light + dark if applicable) with WCAG 2.2 ratios and APCA Lc checks.
- Typography Scale & Layout Composition Plan.

## Validation & Completion Criteria
- Every text/surface pair passes WCAG 2.2 AA (4.5:1 / 3:1) and APCA targets (body ≥ Lc 75, display ≥ Lc 60).
- All fluid `clamp()` font definitions use `rem` with `max <= 2.5 * min`.
- Layout avoids repetitive section templates, arbitrary decorative shadows/gradients, and empty filler tiles.
- Copy guidance uses specific active-voice CTAs and zero banned buzzwords.

## Non-Use Conditions
- **Do NOT Use When:** Implementing token pipelines (`design-system`) or coding components (`frontend-ui`).
