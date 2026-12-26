# UI Craft, Copy, Form UX, and State Reference

Load this guide on demand from `ui-design`, `frontend-ui`, `information-architecture`, or `ui-polish`.

## 1. Anti-Slop Visual & Composition Rules
- **No Template Clichés**: Ban default purple-blue AI gradients, unrequested neon glows, pure-black shadows on light backgrounds, and repetitive three-column icon-card grids.
- **Card Discipline**: Use elevated cards only when grouping distinct interactive or comparable records. Otherwise group with whitespace, alignment, and 1 px semantic dividers (`border-t`, `divide-y`).
- **Layout Rhythm**: Never stack > 2 consecutive left-image / right-text sections. Never repeat the exact same section layout family twice on a marketing page. A bento grid must contain exact cells for real content—never empty filler tiles.
- **Hero Stack Discipline (Max 4 Text Elements)**:
  1. Zero or one concise eyebrow/brand marker (ban tracked-out ALL-CAPS eyebrows above every heading).
  2. Max 2-line headline sized proportionally to word count.
  3. Max 20-word / 4-line subtext.
  4. 1 primary CTA + max 1 secondary CTA.
- **No Fabricated Proof**: Never invent uptime numbers ("99.9%"), customer counts, reviews, or fake avatars. Use verified data or `[REAL DATA]` placeholders.

## 2. Interface Copy & Micro-Typography Standards
- **User Perspective & Plain Verbs**: Label features by user outcome ("Notifications", not "Webhook Config"). Use active voice, second person ("Your invoices"), and specific CTAs ("Save API Key", not "Submit" or "Continue").
- **Vocabulary Continuity**: Match action labels across the whole flow ("Publish" button → "Publishing…" status → "Published" toast).
- **Banned Filler Buzzwords**: Avoid "AI-Powered", "Next-Gen", "Seamless", "Revolutionary", "Cutting-Edge".
- **Typographic Polish**: Use real ellipsis `…` (never `...`), curly quotes in prose, non-breaking spaces in units/shortcuts (`10&nbsp;MB`, `⌘&nbsp;K`), `font-variant-numeric: tabular-nums` for numbers/tables, and `text-wrap: balance` on headings.

## 3. Empirical Form UX Matrix (Baymard Benchmarks)
- **Field Count Discipline**: Aim for ≤ 12–14 total form elements in checkout/onboarding; cut optional fields that do not block task completion.
- **Layout**: Single-column default. Inline side-by-side rows only for tightly coupled groups (City + State + ZIP, Expiry + CVV).
- **Labels & Help**: Permanent visible top-aligned `<label>` above every field. Persistent helper text below the input. Never use placeholders as labels.
- **Validation Timing**: Validate `onBlur` by default (never punish mid-typing). Exceptions: live feedback for password strength rules; debounced async checks for username/email availability; live visual formatting for credit cards/phones.
- **Error Wiring**: Pair error text via `aria-describedby`, announce updates with `aria-live="polite"`, keep submit enabled until submission starts, show spinner while pending, and move keyboard focus to the first invalid field on failed submit. Never block `onPaste`.
- **Single-Page vs. Multi-Step**: 2–5 fields → Single page; 6+ fields or high-stakes (KYC/checkout) → Multi-step with visible progress bar and local auto-save between steps.

| Field Type | `type` | `inputmode` | `autocomplete` |
| :--- | :--- | :--- | :--- |
| Email Address | `email` | `email` | `email` |
| Phone Number | `tel` | `tel` | `tel` |
| Postal / ZIP Code | `text` | `numeric` | `postal-code` |
| Credit Card Number | `text` | `numeric` | `cc-number` |
| Card Security Code (CVV) | `text` | `numeric` | `cc-csc` |
| Full / First / Last Name | `text` | `text` | `name` / `given-name` / `family-name` |
| Street Address | `text` | `text` | `street-address` |
| Password | `password` | `text` | `new-password` / `current-password` |

## 4. Mandatory Four-State Matrix
Every data-driven component or screen must implement:
- **Loading**: Structure-matched skeleton reserving exact final geometry (0 CLS), `aria-busy="true"`, exposed as loading (not empty content). Skip skeletons for < 200 ms responses to avoid flicker.
- **Empty**: Clear explanation of why no items exist + single primary CTA to create/import/reset filters.
- **Error**: Direct explanation of what failed + actionable recovery (Retry, Fix Input, Offline Saved Notice). Never apologize vaguely or dump raw stack traces.
- **Populated / Success**: Clear state confirmation + resilience against short, average, and 100+ character user strings (`min-w-0`, `truncate`, `line-clamp`).
