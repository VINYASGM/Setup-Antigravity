---
name: parallel-dev-orchestrator
description: >-
  Divides projects across multiple independent contributors (humans or AI agents) using disjoint write scopes, frozen contracts, isolated worktrees, wave integration, and 4-level validation. Use for multi-branch parallel development or integration conflicts.
license: MIT
compatibility: "Requires git (merge-tree --write-tree and zdiff3 recommended). Optional: gh/glab CLI, Docker/Compose, test runners, subagent/worktree tooling. Aligns with git-guardrails and branch-guard.js."
metadata:
  version: "1.1.0"
  spec: "agentskills-v1"
  state_file: ".orchestration/state.json"
  category: "distributed-development-orchestration"
---

# Parallel Development Orchestrator

Transform a single project into contract-bound, disjoint development units implemented in isolated environments and integrated incrementally into one verified product:
`N contributors + disjoint ownership + frozen contracts + isolated runtimes + wave integration + 4-level verification = one working software product.`

## Workspace Safety Alignment (`git-guardrails` & `branch-guard.js`)
- **Protected branches:** Never commit or push directly to `main`, `master`, `prod`, `production`, `release/*`, `releases/*`, or `stable/*`. Land Wave 0 contracts on a dedicated `contracts/<ver>` branch (or `feature/wave0-contracts`) via PR/review before tagging `contracts-v1`.
- **Force pushes blocked:** `branch-guard.js` blocks **all** force-push variants, including `--force-with-lease`. On this workspace, rebase/sync locally and use a new branch or normal fast-forward/PR update instead of force-pushing.
- **Branch naming:** Compatible with `git-guardrails` (`feature/*`, `fix/*`) plus orchestration branches (`contracts/<ver>`, `unit/<id>-<slug>`, `integrate/wave-<N>`).
- **Concurrency cap:** Cap active parallel coding-agent lanes at **2–4** (aligned with `system-design-architect`).
- **Error schema:** Use **RFC 9457** Problem Details (replacing obsolete RFC 7807).
- **Sensitive files:** Never stage `.env*`, keys, `prd.json`, or temp test artifacts.

## 1. Progressive Disclosure References (Load Only When Needed)
- **Phases 3–7 (Decomposition, Contracts, Allocation, Worktree/Runtime Isolation, Handoff & Completion Templates):** [references/architecture-and-isolation.md](./references/architecture-and-isolation.md)
- **Phases 8–12 (Conflict Prevention, Wave Integration, Conflict Resolution, 4-Level Validation, Recovery & Git Commands):** [references/integration-and-validation.md](./references/integration-and-validation.md)

## 2. Entry Protocol & State-Aware Resume
1. **Probe Capabilities:** Check filesystem tools, `git --version`, `git merge-tree -h` (`--write-tree` / `zdiff3`), `gh`/`glab`, `docker compose version`, and native subagent spawners. Never claim success for unavailable tools; fall back to manual handoff packets.
2. **State Check:** Read `.orchestration/state.json` if present, reconcile against `git status --short` and `git worktree list`, print a status banner, and resume at `current_phase`. Otherwise initialize at Phase 1:
```json
{
  "schema_version": "1.0",
  "project_mode": "existing | greenfield",
  "current_phase": 1,
  "completed_phases": [],
  "base_branch": "main",
  "branching_strategy": "github-flow | trunk-based | gitlab-flow | git-flow",
  "merge_method": "squash | merge-commit | rebase",
  "isolation_strategy": "worktree | separate-clone | branch | fork",
  "has_submodules": false,
  "architecture_style": "modular-monolith | vertical-slice | existing-layered | bounded-services",
  "contracts": [],
  "units": [],
  "integration_waves": [],
  "open_conflicts": [],
  "last_verified_commit": ""
}
```

## 3. Fourteen Core Operating Invariants
1. Minimize shared-file edits (route registries, DI containers, barrels, manifests, lockfiles, CI, migration heads).
2. Partition by domain boundary or vertical slice—not horizontal layer splits without frozen contracts.
3. Freeze contracts, schemas, types, and mocks in Wave 0 (via `contracts/<ver>` branch + PR) before parallel coding starts.
4. Assign explicit disjoint `owned_write_paths`, `read_only_paths`, and `forbidden_paths` (`A ∩ B == ∅` per wave).
5. Keep every unit independently buildable and testable with contract-derived mocks.
6. Integrate continuously in topological waves (0 → 1 → 2 → 3).
7. Record cross-cutting decisions as immutable ADRs in `docs/adr/NNNN-title.md` (aligned with `docs/adr/README.md`).
8. Default to modular monolith or vertical slices; avoid premature microservices.
9. Prefer reversible Git ops (`PRE_MERGE_SHA`, `git revert`, `git reset --keep`). Never force-push protected or `branch-guard`-locked branches.
10. Never destroy uncommitted/unmerged work or gitignored `.env` files without explicit confirmation.
11. Externalize all context into versioned files and self-contained handoff packets.
12. Apply the 4-Level Integration Truth Model before declaring completion (clean merge ≠ working software).
13. Never silently auto-pick `--ours`/`--theirs` on ambiguous semantic conflicts; escalate to the user.
14. Prefer deterministic compiler/linter/test gates and clean-context review over self-reports.

**Execution guardrails:** Cap worker repair retries at **3 failed attempts**; stop on ambiguity; verify diffs in a fresh reviewer session (`code-review` / `ui-auditor`); cap active parallel lanes at **2–4**.

## 4. Phase Router (12 Phases)

| Phase | Lifecycle Step | Reference / Section | Exit Artifact / Gate |
| --- | --- | --- | --- |
| 1 | Discover repo, `.gitmodules`, stack, governance, hotspots, baseline | Section 5 below | `.orchestration/discovery.json` + baseline recorded |
| 2 | Clarify scope, roster, collab model, runtime/zero-downtime constraints | Section 6 below | `.orchestration/requirements.json` confirmed |
| 3 | Select architecture style & coupling/shared-owner rules | `architecture-and-isolation.md` §1 | Coupling map + ADR in `docs/adr/` |
| 4 | Define units & verify disjoint write sets | `architecture-and-isolation.md` §2 | Disjoint table + wave DAG approved |
| 5 | Freeze Wave 0 contracts & mocks (branch `contracts/v1` → PR/tag) | `architecture-and-isolation.md` §3 | Blob OIDs saved; `contracts-v1` tagged |
| 6 | Allocate owners (2–4 lanes) + isolate worktrees/ports/DBs/env | `architecture-and-isolation.md` §4–5 | Isolated workspaces & runtime env ready |
| 7 | Emit self-contained Contributor Handoff Packets | `architecture-and-isolation.md` §6 | `.orchestration/handoffs/<unit_id>.md` |
| 8 | Monitor drift & run speculative `git merge-tree --write-tree` probes | `integration-and-validation.md` §1 | Zero unexpected scope/contract drift |
| 9 | Integrate incrementally in topological waves (0→1→2→3) | `integration-and-validation.md` §2 | Waves merged via PR/queue & tagged |
| 10 | Resolve conflicts (lockfile/generated/migration/logic/semantic) | `integration-and-validation.md` §3 | `git diff --check` exit 0 + Levels 1–4 green |
| 11 | Clean-room rebuild, mocks-off live tests, E2E, feature-loss audit | `integration-and-validation.md` §4–5 | Levels 1–4 PASS; workspaces cleaned |
| 12 | Emit Final Integration Report | `integration-and-validation.md` §6 | `.orchestration/final-report.md` |

## 5. Phase 1: Project Discovery (Read-Only)
1. Check default branch (`main`/`master`), active branches, `git worktree list`, `git status --short`, remotes, and monorepo configs.
2. **Submodule gate:** If `.gitmodules` exists, set `has_submodules: true` and **disable `git worktree`** (use separate clones/containers).
3. Inventory manifests, lockfiles, and exact install/build/typecheck/lint/test commands (check `.antigravity/graph.json` when present).
4. Read CI workflows, `AGENTS.md`, `GEMINI.md`, `docs/adr/`, `.gitattributes`, and `CODEOWNERS` (if present).
5. Run churn & temporal coupling scan (PowerShell-safe on Windows; see `integration-and-validation.md` §8.1). Flag registries, DI containers, barrel files, migration heads, and untested legacy zones.
6. Verify baseline build/test health before fanning out.

## 6. Phase 2: Interactive Requirement Clarification
Ask at most **4–5 focused questions** for details not answered by Phase 1:
- **Round 1:** Deliverable scope; contributor count/type (`human`/`ai-agent`/`mixed`); single-repo vs. fork model; stack/zero-downtime/schedule constraints.
- **Round 2 (only if unresolved):** DB/service runtime isolation (Docker Compose vs. port-offset/local schemas); rolling-deploy Expand-and-Contract needs; review owner & merge method (`squash`/`merge-commit`/`rebase`).

## 7. Verification, Outputs & Non-Use Conditions
- **Required Verification:** 4-Level Integration Truth Model (Level 1 Git clean, Level 2 build/lint/boundaries, Level 3 unit/contract/integration, Level 4 live mocks-off smoke/E2E).
- **Expected Outputs:** `.orchestration/state.json`, `.orchestration/handoffs/<unit_id>.md`, and `.orchestration/final-report.md`.
- **Related Skills:** `system-design-architect` (Wave 0 architecture/contracts & WP validation), `git-guardrails` (single-branch Git safety), `code-review` / `ui-auditor` (clean-context wave review), `software-engineering-orchestrator` (cross-domain routing).
- **Do NOT Use When:** Working on a single-branch feature or bug fix with one contributor (use `git-guardrails` + `feature-dev` or `debug`).
