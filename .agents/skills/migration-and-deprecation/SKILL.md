---
name: migration-and-deprecation
description: >-
  Executes incremental, reversible upgrades, API deprecation removal, and zero-downtime column renames/rollouts (Expand-Contract, Strangler Fig, codemods). Use for multi-step schema/framework migrations; not for minor bumps (dependency-audit-and-updates).
---

# Deprecated API Detection & Incremental Framework Migration

## 1. Purpose
Eliminate deprecated APIs and migrate frameworks, runtimes, or major libraries through small, deployable, reversible steps—preventing stalled "80%-done" big-bang rewrites that leave organizations maintaining two parallel systems.

## 2. Invocation Conditions
- Detecting deprecated internal/external APIs, language features, or EOL runtime/framework usage.
- Executing a major framework/library migration (e.g., React/Next.js router, ORM swap, Python/Java/Go/Node runtime upgrade, auth library replacement).

## 3. Inputs, Outputs & Prerequisites
- **Required Inputs:** Source & target framework/API versions; official migration guide/release notes; blast-radius scope; acceptable rollout constraints (dual-run compatibility, CI budget).
- **Expected Outputs:** Deprecated API Usage Inventory (`path:line` + severity/EOL timeline), Incremental Migration Plan (Derisk -> Enable -> Finish), executed stage edits/codemods, prevention lint rule (blocking new deprecated usage), and full verification evidence.
- **Prerequisites:** Only when callers/seams are unknown, run `codebase-analysis` (`../codebase-analysis/references/architecture-and-flow-discovery.md`); check `git status --short`. Load `GEMINI.md` and `../../references/verification-commands.md`.

## 4. Execution Procedure
1. **Inventory Deprecated & Impacted Surface Area:**
   - Enable compiler/runtime deprecation warnings (`PYTHONWARNINGS=default`, `NODE_OPTIONS=--trace-deprecation`, `tsc`/ESLint `@typescript-eslint/no-deprecated`, `javac -Xlint:deprecation`, `cargo clippy`, `staticcheck SA1019`) and run structural grep/AST search across the repo.
   - Group call sites by pattern (mechanical 1:1 rewrites vs. behavioral/architectural shifts) and verify test coverage on affected modules (invoke `regression-and-failure-triage` for characterization tests if untested!).
2. **Design Incremental Migration Arc (Derisk -> Enable -> Finish):**
   - **Stage 1 — Derisk:** Prove the new target works on **one representative, non-trivial vertical slice** behind an abstraction seam (**Branch by Abstraction** for shared internals, **Strangler Fig** for routes/services, or official compatibility bridge). Establish a **ratchet rule** (linter/fitness test) immediately banning *new* usage of the deprecated API so the target stops moving.
   - **Stage 2 — Enable:** Automate mechanical conversions across the codebase using official codemods or deterministic AST transforms (`jscodeshift`, `ast-grep`, `GritQL`, `OpenRewrite`, `libcst`) rather than error-prone manual regex edits. Verify each isolated batch passes build, typecheck, and tests.
   - **Stage 3 — Finish (Last Mile):** Migrate remaining bespoke/edge-case call sites, verify zero remaining references via 6-layer check (`reference-verified-cleanup`), remove temporary compatibility shims/flags, and drop the deprecated dependency.
3. **Honor Sequential Major-Version Bridges:** When jumping multiple major versions (e.g., v2 -> v4), step through official intermediate major versions (`v2 -> v3 -> v4`) when official guides rely on deprecation warnings or codemods at each hop.
4. **Verify Every Stage Deterministically:** Run strict frozen install, clean build, typecheck, deprecation-warning check, and unit/integration/E2E tests after each stage before advancing.
5. **Update Docs & Changelogs:** Handoff to `changelog-and-doc-sync` (recording `Deprecated` / `Removed` / `Changed` + migration notes) and `documentation` (ADR if architecture shifted).

## 5. Decision-Making Rules
- **IF** tempted to perform a single big-bang cutover touching hundreds of files -> reject; split into reversible, independently shippable waves (delegating multi-branch/wave coordination to `git-guardrails / parallel-dev-orchestrator` if parallelized).
- **IF** a framework codemod is run -> inspect its diff thoroughly for semantic edge cases (async behavior changes, default value shifts, error-type changes) rather than trusting syntactic transforms blindly.
- **IF** deprecated APIs are exposed to external consumers -> enforce a two-release SemVer deprecation cycle (announce + warn in MINOR, remove in later MAJOR).

## 6. Safety Constraints & Failure Handling
- **Safety Constraints:** Enforce `GEMINI.md`. Never suppress deprecation warnings to silence CI without an explicit tracked remediation plan. Never leave two competing frameworks half-migrated without a ratchet rule and Finish plan. Delegate Git branches/commits/PRs via `../../references/orchestration-routing.md`.
- **Failure Handling:** Cap repair loops at 3 attempts per migration slice; if a slice fails unpredictably, revert that slice, narrow the seam, and inspect official changelog breaking semantics.

## 7. Validation & Completion Criteria
- **Validation Criteria:** Deprecation ratchet lint active; target slice/stage passes clean build, typecheck, tests, and deprecation check; zero behavioral regressions.
- **Completion Criteria:** Completed migration stage is deployable and reversible on its own (or full Finish stage verified with zero legacy references remaining).

## 8. Reporting Format
Markdown report with **Migration Progress Matrix** (`Stage (Derisk/Enable/Finish) | Deprecated Sites Before -> After | Ratchet Rule | Verification Status | Remaining Last-Mile Items`). Emit the JSON envelope from `../../references/structured-output-schemas.md` only for orchestrated multi-wave handoffs.

## 9. Related Skills & Non-Use Conditions
- **Related Skills:** Follows `codebase-analysis` (`../codebase-analysis/references/architecture-and-flow-discovery.md`) when layout is unknown and `dependency-audit-and-updates`; pairs with `regression-and-failure-triage`, `reference-verified-cleanup`, and `changelog-and-doc-sync`.
- **Do NOT Use When:** Executing routine minor/patch updates (`dependency-audit-and-updates`) or refactoring within the same framework (`simplify`).
