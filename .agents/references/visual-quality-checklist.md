# Visual QA & Browser Verification Reference

Load this guide on demand from `ui-review`, `ui-polish`, and `ui-release-gate`.

## 1. Visual Inspection Rubric (Apply to Captured Screenshots)
- **Above-the-Fold Clarity**: Primary value proposition / workspace purpose and primary CTA are immediately legible at both 360×800 and 1280×800 without oversized headlines pushing actions offscreen.
- **Alignment & Grid Discipline**: Sibling cards share consistent baselines, equal padding, and matched corner-radius math; zero accidental ragged margins or stray 1 px misalignments.
- **Typography & Readability**: Clear 3-level hierarchy (display/heading, body, meta), comfortable line length (≤ 75 ch for prose), tabular numerals in tables/KPIs, zero clipped or overlapping text.
- **Contrast & Dark Mode Fidelity**: Crisp ink-on-surface contrast in both light and dark themes; muted labels remain easily legible (APCA ≥ Lc 75 body); native inputs, scrollbars, and `<select>` menus honor `color-scheme: dark`.
- **Surface & Anti-Slop Check**: No arbitrary neon gradients, pure-black muddy drop shadows on white surfaces, empty bento filler tiles, or repetitive identical section templates.
- **Overflow & Stress Resilience**: Zero horizontal scrollbar (`scrollWidth <= clientWidth`), long strings truncate/wrap cleanly, images maintain natural aspect ratios without stretching/pixelation.

## 2. Antigravity Live Browser Verification Checklist
- **Antigravity App (Built-In Browser)**: Ask the agent directly or run `/browser` to open local preview, resize viewports, inspect console/network, click flows, and save key screenshots to Artifacts for inline region commenting.
- **Antigravity CLI / IDE / VS Code (`/browser` via Chrome DevTools MCP)**:
  - Example prompt: `/browser Open http://localhost:3000, verify zero console or failed network errors, test 360x800 and 1280x800 viewports checking document.documentElement.scrollWidth <= window.innerWidth, open and close the navigation drawer via keyboard, and save desktop and mobile screenshots as artifacts.`
  - For performance gates: `/browser Open http://localhost:3000 in Chrome, run a Lighthouse audit and performance trace under mobile throttling, and report LCP, INP, CLS, and accessibility findings.`
- **Automated Regression Suite (When Playwright Is in the Repo)**:
  - Combine structural semantics (`await expect(page.getByRole('main')).toMatchAriaSnapshot(...)`), automated a11y (`new AxeBuilder({ page }).analyze()` expecting zero violations), and visual baselines (`await expect(page).toHaveScreenshot(...)`) across critical journeys.

## 3. Pre-Handoff Sign-Off Questions
- Did every modified route render in a real browser with 0 console errors and 0 failed network requests?
- Did we test at least one failure/empty state and one keyboard-only flow live?
- Are saved screenshot artifacts concise and directly mapped to the verified changes?
