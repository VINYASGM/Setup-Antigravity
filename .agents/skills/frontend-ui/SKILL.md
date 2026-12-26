---
name: frontend-ui
description: >-
  Builds stack-idiomatic frontend components, pages, and forms with semantic HTML, Baseline CSS, Baymard form UX, SSR hydration safety, and 4 UI states. Use for UI code; not for brand direction (ui-design), QA audits (ui-review), or motion (interaction-design).
disable-slash-command: false
---

# Frontend UI Implementation Skill

## Purpose
Deliver maintainable, accessible, stack-native frontend UI code with zero unnecessary dependencies, rock-solid layout geometry, older-browser resilience, and complete real-world state handling.

## Invocation
- Autonomous when implementing UI components, screens, forms, or layout systems.
- Explicit slash command: `/frontend-ui [component, page, or spec path]`.

## Required Inputs
- Existing project codebase (framework, CSS engine, component primitives, icon system, token files, `DESIGN.md`).
- Feature requirements, IA spec, or visual spec (if building new views).

## Execution Procedure
Read `.agents/references/ui-principles.md` (especially Form UX and Mandatory Four-State Matrix) when implementing forms or data views.
- [ ] **1. Inspect Stack & Conventions First:** Read `package.json`, TypeScript/linter config, CSS entry point (`@layer`, Tailwind v4 `@theme`, CSS Modules, etc.), icon library, and existing component directories. Match naming, file structure, and state patterns idiomatically.
- [ ] **2. Reuse Before Building:** Identify existing primitives (`Button`, `Input`, `Dialog`, `Select`, `Table`, `Toast`) and headless libraries (Base UI, Radix, React Aria, native `<dialog>`). Do not install new UI, icon, or animation packages unless existing tools cannot satisfy accessibility or functional needs cleanly; disclose compressed KB cost first.
- [ ] **3. Author Semantic HTML First:** Structure landmarks, headings, native buttons/links, `<form>`, `<fieldset>`/`<legend>`, and `<table>` semantics before styling so older browsers and assistive tech degrade cleanly.
- [ ] **4. Implement Modern, Resilient CSS:**
  - Prefer Baseline Widely available CSS: Grid, Subgrid, `@container` queries, `@layer`, tightly scoped `:has()` (never `body:has(...)`), `oklch()`/`color-mix()`, logical properties (`padding-inline`, `margin-block`), `aspect-ratio`, and `svh`.
  - Wrap Baseline Newly available or experimental features (`@starting-style`, scroll-driven animations, `<dialog closedby="any">` light-dismiss with JS fallback) behind progressive-enhancement checks (`@supports` / feature detection).
  - Consume strictly Tier 2 semantic (or approved Tier 3 component) design tokens—never hardcoded hex values.
- [ ] **5. Implement Complete Form UX (When Building Forms):**
  - Single-column default (inline side-by-side rows only for tightly coupled groups like City/State/ZIP).
  - Permanent top-aligned `<label htmlFor>` + helper text below inputs; never placeholder-only labels.
  - Appropriate `type`, `inputmode`, `autocomplete`, and `spellcheck="false"` on emails/usernames/codes.
  - Validate `onBlur` by default (live for password strength; debounced async for username/email availability); link errors via `aria-describedby` + `aria-live="polite"`, keep submit enabled until request starts (show spinner + "Saving…" while pending), and move focus to the first invalid input on failed submit.
- [ ] **6. Build All Four Mandatory UI States:** Every async or data-backed view must explicitly implement:
  - **Loading:** Structure-matched skeleton (reserving exact final geometry for 0 CLS) or inline pending indicator ending with ellipsis `…`.
  - **Empty:** Plain explanation of why it is empty plus a concrete next-step CTA (never a blank void).
  - **Error:** Plain statement of what failed plus an actionable recovery control (Retry / Edit / Offline Notice)—never vague apologies or raw stack traces.
  - **Success / Populated:** Confirmation matching the CTA verb ("Publish" → "Published") and resilient handling of short, average, and 100+ character user strings (`min-w-0`, `truncate`, `line-clamp`).
- [ ] **7. Protect Destructive Actions & Internationalization:** Gate destructive mutations behind confirmation dialogs or undo windows. Format dates, numbers, and currencies with `Intl.DateTimeFormat` / `Intl.NumberFormat`; guard brand/code literals with `translate="no"`.
- [ ] **8. Run Fast Deterministic Checks + Live Visual Smoke Test:** Execute typecheck/lint/unit tests (`tsc --noEmit`, `eslint`, `vitest`/`npm test`) and `node ./scripts/ui-lint-hook.js` on modified UI files, then inspect the rendered component in built-in browser or `/browser` at desktop and 360 px mobile.

## Relevant Skills
- **Upstream:** `information-architecture`, `ui-design`, `design-system`.
- **Collaborating & Downstream:** `responsive-design` (viewport adaptation), `interaction-design` (micro-interactions), `accessibility-audit` (deep WCAG verification), `ui-performance` (CWV & bundle tuning), `ui-review` (post-build QA).

## Decision Criteria
- **Zero-Dependency Default:** Reach for native `<dialog>`, `<details>`, CSS Grid, existing icons, and `Intl.*` before adding npm packages.
- **Hydration, Fetch Race & Input Hygiene:** Prefer uncontrolled/native form state where simple; avoid per-keystroke full-tree re-renders; guard client-only date/locale/random values against deterministic SSR/CSR hydration mismatches; cancel or ignore stale async data fetches (`AbortController` / request key checks) to prevent race-condition state overwrites.
- **DOM Virtualization:** Virtualize lists exceeding ~50 complex items or apply `content-visibility: auto` with `contain-intrinsic-size`.

## Gotchas
- **Trap:** Using `body:has(.modal-open)` across large DOM trees, triggering style-recalculation lag on low-end phones. **Fix:** Scope `:has()` to small component subtrees (e.g., `.field:has(:user-invalid)`).
- **Trap:** Mixing physical (`margin-left`) and logical (`margin-inline-start`) properties on the same element. **Fix:** Standardize on logical properties consistently across component styles.
- **Trap:** Omitting `min-width: 0` on flex/grid children containing long unbroken strings. **Fix:** Always add `min-w-0` on flex/grid containers that wrap or truncate text.

## Expected Outputs
- Production-ready, type-safe, lint-clean UI components/styles consuming design tokens.
- Brief implementation summary noting components reused, states covered, and verification output (typecheck, lint, browser check).

## Validation & Completion Criteria
- Typecheck, linter, and existing unit tests pass with zero regressions.
- Loading, empty, error, and populated states are all implemented and verified.
- Zero hardcoded hex colors or uncalibrated spacing literals introduced outside token definitions.
- Live browser check confirms clean render and zero console/hydration errors at desktop and mobile widths.

## Non-Use Conditions
- **Do NOT Use When:** Defining brand direction (`ui-design`), auditing live UI regressions (`ui-review`), or designing motion specs (`interaction-design`).
