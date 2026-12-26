---
name: regression-and-failure-triage
description: >-
  Triages failing/flaky tests (Luo et al. taxonomy), writes characterization tests before legacy refactors, and locks down regression tests. Use for flaky tests or legacy safety nets; not for coverage/mutation audits (coverage-and-validation) or refactoring (simplify).
---

# Regression Testing, Characterization Tests & Test Failure Triage

## 1. Purpose
Restore trustworthy CI signals by proving whether a test failure is a real product regression, a legitimate spec change, or a flaky test defect—and lock down both legacy behavior (characterization) and fixed bugs (regression) permanently.

## 2. Invocation Conditions
- Investigating unexpected or intermittent (flaky) test failures in local runs or CI.
- Writing characterization tests to lock current behavior of untested legacy code before refactoring.
- Authoring targeted regression tests after a bug fix.

## 3. Inputs, Outputs & Prerequisites
- **Required Inputs:** Failing/flaky test name(s) and failure logs (OR target legacy module/fixed bug for characterization/regression authoring); repository root.
- **Expected Outputs:** Failure Classification (`PRODUCT_REGRESSION` | `SPEC_CHANGE_UPDATE` | `FLAKY_TEST_DEFECT` | `ENV_PARITY_BUG`), root-cause fix (never blind retry), deterministic repeat-run proof, or characterization/regression test suite.
- **Prerequisites:** `debug` scientific discipline; `git status --short`. Load `GEMINI.md` and `../../references/testing-and-doubles-guide.md` (Section 3).

## 4. Execution Procedure
Select the active mode:

### Mode A — Test Failure & Flakiness Triage
1. **Reproduce & Separate Signal from Noise:** Run the failing test in isolation, then inside its full file/suite, then across **N=5–10 repeated runs** (and under randomized order or parallel workers if supported).
   - Fails deterministically in isolation -> suspect **real product regression** or **intentional spec change** (verify against code diff and spec—do NOT rewrite the test blindly!).
   - Passes in isolation, fails in suite/parallel -> **Test Order Dependency** or **Shared State Pollution**.
   - Passes/fails intermittently on unchanged code -> **Flaky Test** (or real intermittent concurrency/timeout bug in production code—verify before calling it "just a bad test"!).
2. **Classify Flaky Root Cause (Luo et al., FSE 2014 Empirical Priority):**
   - **Async Wait (~45%):** Replace hardcoded `sleep`/`waitForTimeout` with explicit condition awaits, event signals, or auto-waiting assertions.
   - **Concurrency (~20%):** Inspect shared in-memory objects touched by 2+ threads/tasks; reproduce under `-race`/sanitizer; synchronize properly.
   - **Test Order Dependency (~12%):** Locate leaked DB rows, caches, singletons, globals, env vars, or browser storage; enforce per-test isolation, unique IDs, and deterministic cleanup.
   - **Environment / Time / Randomness (~23%):** Inject frozen clocks, explicit UTC/timezones, fixed seeds, deterministic sorting, and container parity.
3. **Verify Stability Deterministically:** Re-run the repaired test **>=10 consecutive times** (and in parallel/shuffled suite) with `0` failures. Never rely on CI retry counts to mask an unfixed flake.

### Mode B — Characterization & Regression Test Authoring
1. **Characterization Tests (Legacy Code):** Probe actual current outputs across representative and edge inputs through the safest Feathers seam; record **what the code actually does today** (even quirks—label quirks clearly, do not "fix" them during characterization). Keep assertions behind a stable boundary so they run unedited before and after refactoring.
2. **Regression Tests (Bug Fixes):** Encode the minimized failing input from `debug`; prove the test **fails** against the unfixed code and **passes** with the fix; ensure it asserts the exact behavioral invariant rather than fragile implementation trivia.

## 5. Decision-Making Rules
- **IF** an existing test fails after a feature edit and contradicts the new requirement -> verify whether the requirement explicitly authorized the behavior change before updating the test; if unclear, escalate `BLOCKED`.
- **IF** a flaky test reveals an intermittent production timeout or race condition -> escalate to `debug` / `error-handling-and-concurrency`; do NOT quarantine away a real user bug.
- **IF** a severe flake blocks CI and cannot be fixed within the current cycle -> recommend time-boxed quarantine (with explicit owner and <=2-week SLA) ONLY with user approval; never silently delete the test.

## 6. Safety Constraints & Failure Handling
- **Safety Constraints:** Enforce `GEMINI.md` (especially Rule 7: never weaken assertions, add `@skip`, or increase arbitrary sleeps to silence failures). Delegate Git bisect/commits via `../../references/orchestration-routing.md`.
- **Failure Handling:** Cap repair loops at 3 attempts. If a flake reproduces only under CI resource pressure (CPU/memory throttling), document exact resource-affected conditions and stress-test commands.

## 7. Validation & Completion Criteria
- **Validation Criteria:** Repaired flaky test passes >=10× consecutively and under parallel/shuffled execution; regression/characterization tests proven able to fail on fault injection and pass on valid code.
- **Completion Criteria:** True failure category proven, root cause repaired without masking, and CI signal integrity restored.

## 8. Reporting Format
Standard Skill Execution Report (`../../references/structured-output-schemas.md`) with **Failure Triage Matrix** (`Test | Classification | Root Cause Category | Fix Applied | Repeat-Run Proof (e.g., 10/10 PASS)`).

## 9. Related Skills & Non-Use Conditions
- **Related Skills:** Pairs with `debug`, `tech-debt`, `simplify`, and `testing-strategy`.
- **Do NOT Use When:** Designing brand-new test suites from scratch (`testing-strategy`) or running mutation/coverage audits (`coverage-and-validation`).
