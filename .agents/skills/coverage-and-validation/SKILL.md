---
name: coverage-and-validation
description: >-
  Evaluates behavioral test adequacy beyond line % using branch/risk coverage, mutation testing, API schema fuzzing, and CI validation gates. Use to harden test suites or quality gates; not for flaky test triage or characterization tests (regression-and-failure-triage).
---

# Behavioral Coverage Analysis, Mutation Testing & Automated Validation

## 1. Purpose
Measure whether tests actually detect broken behavior—not merely whether lines executed—and wire fast, deterministic automated validation pipelines that catch regressions, contract drift, and surviving mutants before merge.

## 2. Invocation Conditions
- Auditing test coverage gaps on critical modules, churn hotspots, or recent changes.
- Evaluating assertion strength via mutation testing or API schema fuzzing (`Schemathesis`).
- Designing or auditing automated validation stages (commit -> PR -> release).

## 3. Inputs, Outputs & Prerequisites
- **Required Inputs:** Target module(s) or repository; risk tier (critical auth/billing/data vs. peripheral utilities); existing CI validation pipeline.
- **Expected Outputs:** Risk-Weighted Coverage & Assertion Quality Report (branch/condition gaps + surviving mutants + fuzzing findings), prioritized high-leverage test backlog (or implemented tests), and hardened automated validation pipeline checks.
- **Prerequisites:** `testing-strategy` conventions; `git status --short`. Load `GEMINI.md`, `../../references/testing-and-doubles-guide.md` (Section 4), and `../../references/verification-commands.md`.

## 4. Execution Procedure
1. **Measure Branch & Diff Coverage Against Risk (Not Blanket Line %):**
   - Run the project's coverage tool (`pytest --cov --cov-branch`, `vitest --coverage`, `go test -coverprofile`, `cargo llvm-cov`, JaCoCo) on target modules.
   - Intersect uncovered branches with **business criticality** and **churn hotspots** (`tech-debt`). Ignore trivial getters/generated code; focus on error handlers, authz branches, boundary comparisons, state transitions, and persistence edge cases.
2. **Audit Assertion Strength & Run Mutation Testing (on High-Risk Logic):**
   - Inspect existing tests on critical paths for assertion-free "smoke execution," overly broad mocks, or missing negative cases.
   - Where tooling exists (`Pitest`, `Stryker`, `mutmut`, `cargo-mutants`), run **scoped mutation testing** on changed or critical business files (never blindly across huge legacy repos at once). Analyze surviving mutants (e.g., `>=` mutated to `>`, negated conditionals, removed side effects), ignore equivalent mutants, and add targeted behavioral tests killing real survivors.
3. **Run Schema-Driven API Fuzzing (for OpenAPI/GraphQL/gRPC APIs):**
   - Where an API spec and local/staging instance exist, run `schemathesis run <spec> --url <local-url>` (with safe method/rate bounds and `--baseline` for legacy APIs) to uncover unhandled 500s, schema drift, undocumented status codes, and stateful CRUD sequence defects. Capture minimized `curl` reproducers.
4. **Audit & Harden Automated Validation Stages:** Verify CI enforces clear time-budgeted feedback stages without bypassing checks:
   - **Fast / Commit Stage (minutes):** Strict lockfile check, format/lint, typecheck, static boundary rules, fast unit tests.
   - **PR Stage (<15 min target):** Hermetic integration tests, contract breaking checks (`oasdiff`/`buf`), SAST/SCA/secrets scan, diff coverage on changed critical logic.
   - **Release Stage:** Critical-path E2E, schema fuzzing, clean-room production build.
5. **Execute Full Validation Gate:** Run the assembled automated validation command chain end-to-end and record exact exit codes and timings.

## 5. Decision-Making Rules
- **IF** a team enforces a rigid 80–90% global line-coverage gate causing meaningless tests -> recommend replacing global vanity thresholds with **diff/branch coverage on critical modules + mutation score on core domain logic**.
- **IF** a surviving mutant points to dead unreachable code -> hand off to `reference-verified-cleanup` rather than writing a contrived test for dead code.
- **IF** mutation or fuzzing tools are not installed -> conduct manual boundary-condition and assertion-mutation audit on critical files and mark automated mutation/fuzzing `UNVERIFIED`.

## 6. Safety Constraints & Failure Handling
- **Safety Constraints:** Enforce `GEMINI.md`. Never run destructive `Schemathesis` fuzzing (`DELETE`/`POST`) against production environments. Never inflate coverage with assertion-less tests or exclude failing modules from coverage reports.
- **Failure Handling:** Cap validation-pipeline repair loops at 3 attempts; report exact failing gate and root cause rather than weakening the gate.

## 7. Validation & Completion Criteria
- **Validation Criteria:** Coverage/mutation/fuzz findings cite exact `file:line` and concrete missing behavioral invariants; added tests kill targeted mutants and pass deterministically.
- **Completion Criteria:** Automated validation pipeline runs reproducibly with verified exit codes and clearly prioritized remaining test debt.

## 8. Reporting Format
Standard Skill Execution Report (`../../references/structured-output-schemas.md`) with **Coverage & Assertion Quality Table** (`Module | Risk Tier | Branch Cov % | Surviving Mutants / Fuzz Findings | High-ROI Missing Behavioral Tests`).

## 9. Related Skills & Non-Use Conditions
- **Related Skills:** Follows `testing-strategy`; feeds `deploy-checklist` and `tech-debt`.
- **Do NOT Use When:** Writing initial feature tests (`testing-strategy`) or fixing a specific broken test (`regression-and-failure-triage`).
