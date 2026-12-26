# Orchestration Routing & Wave Matrix (Shared Reference)

Load on demand from `software-engineering-orchestrator` (never bulk-load all skills). Routes across all **49 Antigravity-native skills** in `.agents/skills/` with real workspace Git/parallel collaboration bindings.

## 1. Configured Git & Parallel Collaboration Ownership

- **Single-branch Git ops (branching, commits, staging safety, PR prep):** `git-guardrails` + runtime hook `.antigravity/scripts/branch-guard.js` (blocks direct commits/pushes to `main`, `master`, `prod`, `production`, `release/*`, `releases/*`, `stable/*`, force pushes including `--force-with-lease`, and staging `.env*`/keys/`prd.json`/temp tests).
- **Multi-contributor / parallel worktree orchestration:** `parallel-dev-orchestrator` (disjoint write paths, frozen Wave 0 contract branch, runtime/port/DB isolation, wave integration, 4-level validation).
- **Read-only Git inspection permitted inside any skill:** `git status --short`, `git diff`, `git log`, `git show`, `git blame`, `git rev-parse`, `git ls-files`, `git grep`.

## 2. Minimal Sufficient Set & Evidence-Gated Rules

1. Select **2–6 skills** for standard tasks and **<=9 skills** for major multi-module initiatives (10–25% of catalog).
2. Trigger layer/audit skills (`database-development`, `frontend-ui`, `security-review`, `ui-*`) only when the request or Wave 0 reconnaissance confirms those layers or trust boundaries are touched.
3. Skip full `codebase-analysis` for explicitly scoped single-file edits where `.antigravity/graph.json` and local context are already clear.
4. Pair every code-modifying task with verification (`tdd`, `testing-strategy`, `regression-and-failure-triage`, or `coverage-and-validation`).

## 3. Task-Type Routing Matrix

| Task Intent | Wave 0 (Read-Only / Parallel Safe) | Wave 1 (Contracts & Safety Nets) | Wave 2 (Implementation) | Wave 3 (Verify, Review & Git) |
| --- | --- | --- | --- | --- |
| **Repo Understanding / Audit** | `codebase-analysis` (+ `references/architecture-and-flow-discovery.md`) | — | — | Report (no edits) |
| **New Feature (General / Backend)** | `codebase-analysis` | `think-first`, `to-prd`, `design-an-interface` (or `system-design-architect` if multi-module) | `feature-dev`, `backend-and-api-development`, `database-development`, `error-handling-and-concurrency`, `surgical-edits` | `tdd`, `testing-strategy`, `security-review` (if auth/input), `code-review`, `simplify`, `git-guardrails` |
| **Greenfield / Major UI Product** | `ui-research`, `information-architecture` | `ui-design`, `design-system` (`DESIGN.md` + tokens) | `ui-new-product` → `frontend-ui`, `responsive-design`, `interaction-design` | `ui-review`, `accessibility-audit`, `ui-performance`, `ui-polish`, `ui-release-gate`, `git-guardrails` |
| **Brownfield UI Redesign** | `ui-review`, `design-system` (audit) | `design-decisions-protocol` | `ui-refactor` (`surgical-edits`) | `ui-release-gate`, `git-guardrails` |
| **System / Architecture Design** | `codebase-analysis` | `system-design-architect` (or `architecture` / `system-design` for quick ADR/HLD) | `parallel-dev-orchestrator` (if multi-lane worktrees) | `validate_architecture.py`, `code-review`, `git-guardrails` |
| **Bug / Incident / Regression** | `codebase-analysis` (scoped) | `debug` + specialist (`build-and-dependency-debugging`, `boundary-debugging`, `performance-debugging`) | Minimal fix (`surgical-edits`) | `regression-and-failure-triage` / `tdd`, `git-guardrails` |
| **Refactoring / Debt / Cleanup** | `tech-debt` (+ `legacy-and-build-assessment.md`) | `regression-and-failure-triage` (characterization tests FIRST) | `simplify`, `reference-verified-cleanup`, `surgical-edits` | `code-review`, `coverage-and-validation`, `git-guardrails` |
| **Security / A11y / PRR Audit** | `security-review`, `accessibility-audit`, `deploy-checklist` (PRR) | — | Fixes only if requested | Re-run tests/scans, `git-guardrails` |
| **PR Remediation Loop** | `coderabbit-remediate` (parse link → `prd.json`) | `tdd` | `surgical-edits` | `npm test`, `git-guardrails` (never stage `prd.json`) |
| **Config / Deps / Migrations** | `codebase-analysis` | `configuration-and-environment`, `dependency-audit-and-updates`, `migration-and-deprecation` | Staged incremental edits | `coverage-and-validation`, `regression-and-failure-triage`, `git-guardrails` |
| **Docs & Changelog Sync** | `codebase-analysis` | — | `documentation`, `changelog-and-doc-sync` | Link/command check, `git-guardrails` |

## 4. Wave Ordering & Parallel Safety

- **Wave 0 (Parallel Read-Only Safe):** Reconnaissance and audits (`codebase-analysis`, `security-review`, `accessibility-audit`, `code-review`, `ui-auditor`) mutate zero files.
- **Wave 1 (Sequential Contracts & Safety Nets):** Freeze interfaces/schemas (`design-an-interface`, `system-design-architect`, `database-development` expand phase) and write characterization/failing tests before implementation.
- **Wave 2 (Sequential by Default; Parallel ONLY via `parallel-dev-orchestrator`):** Parallel mutating edits require proven disjoint write paths (`owned_write_paths(A) ∩ owned_write_paths(B) == ∅`) and isolated Git worktrees provisioned by `parallel-dev-orchestrator` on non-protected branches.
- **Wave 3 (Integration, Review & Git):** Run deterministic build/lint/typecheck/tests, refresh Graphify (`npm run graphify -- --output .antigravity/graph.json --obsidian docs/architecture`) when code changed, sync docs if affected, and hand off to `git-guardrails` (or `parallel-dev-orchestrator` wave merge).

## 5. Worked Routing Examples (Selective Activation)

1. **Add paginated REST endpoint with auth:** `codebase-analysis` → `backend-and-api-development` + `error-handling-and-concurrency` → `tdd` + `security-review` + `code-review` → `git-guardrails` (6 skills).
2. **Fix flaky checkout test in CI:** `regression-and-failure-triage` → `boundary-debugging` (if DB/HTTP) → `surgical-edits` → `git-guardrails` (3–4 skills).
3. **Zero-downtime rename of DB column:** `database-development` (Expand/Contract) → `migration-and-deprecation` → `regression-and-failure-triage` → `deploy-checklist` (PRR) → `git-guardrails` (5 skills).
4. **Slow build & stale README:** `tech-debt` (`legacy-and-build-assessment.md`) + `changelog-and-doc-sync` + `documentation` → `git-guardrails` (3–4 skills).
5. **Parallel 3-module refactor:** `system-design-architect` (frozen contracts on `contracts/v1` branch) → `parallel-dev-orchestrator` (3 isolated `unit/*` worktrees) → `code-review` + `npm test` → PR merge (never direct push to `main`/`master`).
6. **Audit dark-mode SaaS dashboard UI:** `ui-review` + `accessibility-audit` + `ui-performance` (or delegate to read-only `ui-auditor` subagent).
