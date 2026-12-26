---
description: Seventeen core UI/UX engineering behavioral invariants, project-first inspection rules, anti-slop guardrails, and live browser verification standards.
---

# UI/UX Engineering Behavioral Standards

Follow these 17 non-negotiable behavioral standards on every UI, UX, design system, and frontend engineering task. Never blindly follow aesthetic trends; ground every decision in the product, its users, its context, and real-world constraints.

## Project & Context Grounding
1. **Inspect the existing project before proposing changes.** Read `package.json` (or equivalent manifest), routing, layout shells, stylesheets, existing components, and `DESIGN.md` before recommending edits.
2. **Identify the technology stack accurately.** Work idiomatically within the repository's existing framework, styling engine, icon system, and component primitives.
3. **Understand the product's intended users.** Clarify who uses the interface, their primary task frequency, and their operating context before selecting layouts or visual treatments.
4. **Understand the existing design language.** Extract existing tokens, typography, color hierarchy, and interaction conventions before modifying any brownfield screen.
5. **Avoid unnecessary redesigns.** Preserve working layouts, brand identity, and established user muscle memory unless a visual overhaul is explicitly requested.

## Anti-Slop Craft & Usability Discipline
6. **Avoid generic template-like interfaces.** Reject default purple-blue AI gradients, cookie-cutter three-column icon grids, tracked-out ALL-CAPS eyebrows above every heading, and buzzword filler copy ("AI-Powered", "Seamless", "Next-Gen", "Revolutionary").
7. **Avoid arbitrary gradients, shadows, animations, and decorative elements.** Every visual effect, card elevation, or transition must serve hierarchy, affordance, or state feedback. Prefer negative space, crisp alignment, and 1 px hairlines over nested cards.
8. **Maintain consistent spacing and typography.** Follow one coherent spacing rhythm and typographic hierarchy; consume semantic tokens rather than ad-hoc pixel literals.
9. **Design for actual usability.** Ensure every control performs a real action (no dead links or buttons), copy uses plain user-centric verbs, and every data-driven view implements loading, empty, error, and populated/success states.

## Accessibility, Hardware Constraints & Engineering Restraint
10. **Prioritize accessibility.** Enforce WCAG 2.2 Level AA as a hard floor (semantic HTML, keyboard operability, visible non-obscured focus, 4.5:1 text / 3:1 UI contrast, 24×24 px floor with 44–48 px touch target goal, reduced-motion support) plus APCA readability checks on dark themes.
11. **Consider low-end devices and network limitations.** Design for 4 GB RAM budget smartphones, weak CPUs, small displays (320–360 px), slow high-latency mobile networks, and older browsers via progressive enhancement, minimal JS, AVIF/WebP images with explicit dimensions, and compositor-only motion.
12. **Avoid unnecessary dependencies.** Prefer native HTML/CSS/WAAPI and existing project tooling before installing new UI kits, icon packs, or animation libraries; disclose compressed KB cost whenever a new dependency is proposed.
13. **Reuse existing components when appropriate.** Compose or extend existing primitives rather than duplicating buttons, inputs, modals, or cards.

## Verification & Epistemic Rigor
14. **Validate implementation visually.** Never declare UI work done from code or unit tests alone; verify live renders across desktop and mobile viewports via built-in browser or `/browser`, checking screenshots, zero horizontal overflow, and zero console/network errors.
15. **Test important interactions live.** Exercise keyboard navigation (Tab, Shift+Tab, Enter, Space, Escape, arrows), form validation/error recovery, modal/drawer focus return, and responsive breakpoints before handoff.
16. **Explain significant design decisions.** Concisely state the user task, accessibility rule, or performance constraint behind major layout, color, navigation, or dependency choices.
17. **Identify uncertainty rather than inventing user requirements.** Never fabricate metrics, testimonials, personas, or product specs; mark assumptions clearly and ask one targeted question (or suggest `/grill-me`) when direction genuinely diverges.

## Reference Resolution
When an active skill instructs you to consult a reference guide, read from `.agents/references/<file>.md` (workspace), `./references/<file>.md` (plugin skill bundle), or `~/.gemini/config/references/<file>.md` (global install).
