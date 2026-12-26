# WCAG 2.2 & WAI-ARIA Accessibility Reference

Load this guide on demand from `accessibility-audit` and `ui-release-gate`.

## 1. Automated vs. Manual Coverage Reality
- Automated scanners (`axe-core`, Lighthouse a11y) detect roughly **57%** of WCAG accessibility defects by volume (per Deque Systems' `axe-core` data) and mark ambiguous elements as incomplete.
- The remaining **~43%** require live browser keyboard walkthroughs, focus-obscured checks, ARIA APG interaction testing, zoom/reflow tests, and semantic/reading-order inspection. Never equate a clean automated scan with full compliance.

## 2. Core WCAG 2.2 Level AA Verification Matrix

| Criterion | Level | Normative Requirement / Practical Check | Verification Method |
| :--- | :--- | :--- | :--- |
| 1.1.1 Non-text Content | A | Meaningful images have concise `alt`; decorative images use `alt=""`; decorative icons use `aria-hidden="true"`. | Automated + Manual |
| 1.3.1 Info & Relationships | A | Semantic landmarks, unbroken headings (`h1`–`h6`), `<label>`/`for`, `<fieldset>`/`<legend>`, `<th scope>`. | Automated + DOM |
| 1.4.1 Use of Color | A | Never convey status, errors, or links by color alone; pair with icons, underlines, or text cues. | Visual / Grayscale |
| 1.4.3 Contrast (Minimum) | AA | Normal text ≥ 4.5:1; large text (≥ 24 px regular or ≥ 18.6 px bold) ≥ 3:1. Also check APCA Lc 75/60 on dark themes. | Automated + APCA |
| 1.4.4 Resize Text | AA | Text scales to 200% via browser zoom without clipping/loss (`rem` clamp with `max <= 2.5 * min`). | Live Browser Zoom |
| 1.4.10 Reflow | AA | Zero 2D horizontal scrolling at 320 CSS px width (exceptions: complex data tables/maps). | 320 px Viewport |
| 1.4.11 Non-text Contrast | AA | UI borders, inputs, focus rings, icons, and active state indicators ≥ 3:1 against adjacent colors. | Manual / Color Picker |
| 1.4.12 Text Spacing | AA | No clipping when applying 1.5× line-height, 2× paragraph gap, 0.12× letter, 0.16× word spacing. | CSS Override Test |
| 2.1.1 / 2.1.2 Keyboard & No Trap | A | 100% operable via keyboard; focus can always exit via Tab, Escape, or standard keys. | Live Keyboard |
| 2.4.7 Focus Visible | AA | Every interactive control displays a clear `:focus-visible` indicator (aim for ≥ 2 px, ≥ 3:1 per 2.4.13 AAA). | Live Keyboard |
| 2.4.11 Focus Not Obscured (Min) | AA | WCAG 2.2: Focused element is never completely hidden behind sticky headers, footers, or banners (`scroll-margin-top`). | Live Keyboard Scroll |
| 2.5.3 Label in Name | A | Visible control text appears inside its programmatic accessible name. | DOM / ARIA Tree |
| 2.5.7 Dragging Movements | AA | WCAG 2.2: Every drag/reorder/slider gesture has a single-pointer click/button alternative. | Live Interaction |
| 2.5.8 Target Size (Minimum) | AA | WCAG 2.2: Clickable targets ≥ 24×24 CSS px (prefer 44–48 px on touch; inline sentence links exempt). | Layout Measurement |
| 3.2.6 Consistent Help | A | WCAG 2.2: Repeated help/contact mechanisms stay in the same relative order across pages. | Multi-Page Check |
| 3.3.7 Redundant Entry | A | WCAG 2.2: Previously entered session data is auto-populated or selectable—never re-asked needlessly. | Multi-Step Flow |
| 3.3.8 Accessible Auth (Min) | AA | WCAG 2.2: No cognitive puzzle login without alternatives; allow copy/paste and password-manager autofill. | Login Flow Check |
| 4.1.2 / 4.1.3 Name, Role, Value & Status | A/AA | Accurate ARIA roles/states (`aria-expanded`, `aria-selected`, `aria-invalid`); async status via `aria-live="polite"`. | ARIA Snapshot |

*(Note: WCAG 2.0/2.1 SC 4.1.1 Parsing was removed in WCAG 2.2.)*

## 3. WAI-ARIA Authoring Practices Keyboard Contracts

| Widget Pattern | Required Roles / Attributes | Mandatory Keyboard Interactions |
| :--- | :--- | :--- |
| Modal Dialog | Native `<dialog>` or `role="dialog"`, `aria-modal="true"`, `aria-labelledby`; background `inert` | Focus enters dialog on open; `Tab`/`Shift+Tab` cycles inside; `Escape` closes and returns focus to trigger. |
| Tabs | `role="tablist"`, `role="tab"` (`aria-selected`, `aria-controls`), `role="tabpanel"` (`aria-labelledby`) | `Left`/`Right` (or `Up`/`Down` vertical) moves between tabs; `Home`/`End` first/last; `Space`/`Enter` activates if manual. |
| Menu Button (Actions) | Trigger `aria-haspopup="true"`, `aria-expanded`; popup `role="menu"`, items `role="menuitem"` | `Enter`/`Space`/`Down` opens & focuses first item; `Up`/`Down`/`Home`/`End` navigate; `Escape` closes & returns focus. (Never use for site nav!) |
| Disclosure / Accordion | `<button aria-expanded aria-controls>` (or native `<details>`/`<summary>`) | `Enter`/`Space` toggles panel; optional `Up`/`Down`/`Home`/`End` between accordion headers. |
| Tooltip | `role="tooltip"`, trigger `aria-describedby` | Appears on both hover and focus; stays visible while hovered (SC 1.4.13); `Escape` dismisses without moving focus. |
| Combobox / Autocomplete | `role="combobox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant` | Typing filters; `Down`/`Up` selects option; `Enter` commits; `Escape` closes popup/clears. |
