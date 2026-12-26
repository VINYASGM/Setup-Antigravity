# Parallel Development: Integration, Conflict Resolution, Validation & Recovery (Phases 8–12)

Load on demand from `parallel-dev-orchestrator`. Aligns strictly with `git-guardrails` and `.antigravity/scripts/branch-guard.js` (no direct pushes to protected branches; no force-push variants including `--force-with-lease`).

---

## 1. Conflict Prevention & Monitoring (Phase 8)

### Pre-Development Configuration
- `git config merge.conflictStyle zdiff3` (fallback `diff3`)
- `git config rerere.enabled true` (always pass `--no-rerere-autoupdate` during merges to force review)
- `git config diff.algorithm histogram`
- `.gitattributes`: mark generated files `linguist-generated=true`, binary files `binary`. **NEVER** apply `merge=union` to source code, JSON, YAML, lockfiles, or multi-line changelogs (reserve only for line-independent append-only lists).

### Mid-Development Monitoring
1. **Speculative Merge Probe:** Run `git merge-tree --write-tree --name-only <BRANCH_A> <BRANCH_B>` between `<BASE_BRANCH>` and each unit branch, and pairwise between concurrent units (exit `0` = clean, `1` = conflicting paths printed with zero working-tree mutation).
2. **Write-Scope & Contract-Drift Audit:** Compare `git diff --name-only <BASE_SHA>...<UNIT_BRANCH>` against `owned_write_paths`, and compare `git rev-parse <UNIT_BRANCH>:<CONTRACT_PATH>` against stored blob OIDs in `.orchestration/state.json`. Trigger CCR on unauthorized edits.
3. **Dependency & Migration-Head Check:** Catch unexpected manifest/lockfile changes and multiple DB migration heads (e.g., `alembic heads`).
4. **Sync Cadence:** After a wave merges to `<BASE_BRANCH>`, sync active remaining branches (`git fetch origin` then merge or local rebase — never force-push on `branch-guard.js`-protected setups; push a fresh branch or open a normal PR update if history diverged).

---

## 2. Incremental Wave Integration (Phase 9)

| Wave | Scope | Parallelism | Checkpoint Gate |
| --- | --- | --- | --- |
| **Wave 0** | Scaffold, boundary linters, frozen contracts, mocks, DB Expand migrations | Sequential via `contracts/v1` branch + PR | Tag `contracts-v1`; baseline build + contract linters pass |
| **Wave 1** | Foundational providers + mocked consumers | Parallel (disjoint write sets, 2–4 lanes) | Merge providers via PR; Levels 1–3 green |
| **Wave 2** | Dependent modules wired to real Wave 1 providers | Parallel until wiring; integrate topologically | Mocks replaced with real providers; Levels 1–4 green |
| **Wave 3** | Cross-cutting workflows, full E2E, regression & perf | Integrator + clean-context verifier | Clean-room rebuild + Levels 1–4 green; tag `integration-complete` |

### Per-Unit Integration Steps
1. **Intake & Scope Audit:** Verify Completion Report, `files_changed` ⊆ `owned_write_paths`, zero unapproved deps/contract drift.
2. **Speculative Pre-Flight:** `git merge-tree --write-tree --name-only <BASE_BRANCH> <UNIT_BRANCH>`.
3. **Clean-Context Diff Review:** Fresh reviewer (`code-review` / `ui-auditor`) checks contract fidelity, error handling, boundary rules, and zero weakened/deleted tests.
4. **Controlled Integration:** Save `PRE_MERGE_SHA`. Combine tightly coupled Wave 2 units on `integrate/wave-<N>` staging branch, validate, then land onto `<BASE_BRANCH>` via PR / Merge Queue (NEVER direct commit/push to protected `main`/`master`).
5. **Checkpoint Verification:** Levels 1–3 on Wave 1; Levels 1–4 on Wave 2+. Roll back or apply surgical fix + regression test on failure.
6. **Tag & Clean Up:** Tag `wave-<N>-green`, update `last_verified_commit`, sync downstream units, remove merged worktree/branch only after CI passes.
7. **Feature Flags:** Gate incomplete user-facing entry points behind default-off flags or Branch by Abstraction.

---

## 3. Merge Conflict Resolution (Phase 10)

Never auto-pick `--ours`/`--theirs` on application logic. **STOP & ESCALATE to the user** when:
1. Both contributors intentionally edited the same business logic/API semantics/config incompatibly.
2. Resolution requires choosing between competing product requirements.
3. Conflict touches security, auth/authz, or destructive DB migrations with ambiguous intent.

Present `:1:` (base), `:2:` (ours), `:3:` (theirs), both Handoff Packet objectives, and concrete options.

### Resolution Steps
1. Save `PRE_MERGE_SHA`.
2. Render `zdiff3` markers (`git checkout --conflict=zdiff3 -- <FILE>`), inspect `git log --oneline --left-right --merge -p -- <FILE>`, inspect `:1:`, `:2:`, `:3:`, and check Handoff Packets/ADRs.
3. Apply classification rule below preserving both valid intents.
4. Run `git diff --check` (must exit `0`), audit `git diff AUTO_MERGE`, verify rebase integrity via `git range-diff`, stage, and continue.
5. Re-run Levels 2–4 verification.
6. Log root cause in `.orchestration/state.json` and apply structural prevention.

| Conflict Type | Safe Resolution Procedure |
| --- | --- |
| **A. Lockfile** (`package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`, `bun.lock`, `Cargo.lock`, `uv.lock`, `poetry.lock`, `composer.lock`, `go.sum`) | **NEVER hand-edit lockfiles.** Resolve manifest keeping approved deps from both sides; regenerate via package manager (§8.5); audit diff for downgrades/unfamiliar packages; run strict frozen install. |
| **B. Generated Files** | Resolve source schema first, then re-run official generator. |
| **C. DB Migrations** | Unapplied: re-parent/renumber linearly. Applied to shared DB: create explicit merge migration (disjoint tables/columns only; else escalate). |
| **D. Shared Registry / Config** | Combine non-contradictory entries preserving ordering/schema; escalate on conflicting keys. |
| **E. Application Logic** | Synthesize both valid behaviors; escalate on ambiguity. |
| **F. Syntactic / Semantic** (clean merge, broken build/tests) | Diff both branches against merge base to reconcile renamed symbols, changed signatures, or broken invariants. |

---

## 4. Four-Level Integration Truth Model

| Level | Layer | What It Proves | Mandatory Checks |
| --- | --- | --- | --- |
| **Level 1** | **Git Merge Clean** | Zero textual conflict markers | `git status` clean, `git diff --check` exit `0`, approved scope only |
| **Level 2** | **Build & Static Integrity** | Clean install, compile, typecheck, boundaries | Strict lockfile install, clean build, typecheck, lint, boundary rules, single migration head |
| **Level 3** | **Contract & Integration** | Modules honor contracts across real seams | Full unit suite + contract checks (`oasdiff`/`buf breaking`/schema) + real cross-module integration tests (ephemeral DB/Testcontainers) |
| **Level 4** | **System & Behavioral** | Integrated app boots with real wiring | Mocks disabled, health/smoke checks, critical-path E2E journeys, regression suite |

Never treat Level 1 or isolated unit tests alone as proof of Wave 2+ integration. Verify zero deleted/weakened assertions. Log exact commands, exit codes, and counts (or `UNVERIFIED — manual execution required`).

---

## 5. Final System Gate & Teardown (Phase 11)
1. **Completeness & Orphan Audit:** Confirm all units `MERGED`, check `git worktree list` and `git branch --no-merged <BASE_BRANCH>`.
2. **Clean-Room Rebuild:** Clear incremental caches; run strict lockfile install and full build.
3. **Mocks-Off Audit:** Confirm dev mock servers/MSW disabled in integration/prod builds.
4. **Full Levels 2–4:** Static checks, boundaries, fresh DB migrations from empty state, unit/integration/smoke/E2E.
5. **Feature-Loss Audit:** Compare registered routes, exported APIs, CLI commands, and test counts vs. Phase 1 baseline + Phase 2 deliverables.
6. **Failed Integration Triage:** Check lockfile/cache/env/DB first → map failure to unit or `git bisect` → inspect `git log --cc -p -n 5` → surgical fix + regression test or revert unit cleanly.
7. **Teardown (only after Level 4 passes & merged):** Stop Compose stacks, drop ephemeral DBs, warn before removing worktrees holding gitignored `.env`, then `git worktree unlock` → `git worktree remove` → `git worktree prune -v` → delete merged unit branches.

---

## 6. Final Integration Report (Phase 12)
Save to `.orchestration/final-report.md` with: Overall Status (`PASS` | `PASS WITH LIMITATIONS` | `BLOCKED`), Base Branch/SHA/Tag, Topology, Completed Modules table, Contracts & Dependencies table, Conflicts & Resolutions table, Four-Level Validation Results table (exact cmd, exit code, summary), Remaining Issues/Follow-Ups, and Workspace Cleanup summary.

---

## 7. Recovery & Rollback
- **Abort in-progress:** `git merge --abort` / `git rebase --abort` / `git revert --abort` / `git cherry-pick --abort`.
- **Undo local unpushed integration:** `git reset --keep <PRE_MERGE_SHA>` (never `--hard`).
- **Undo pushed squash merge (via revert PR):** `git revert <SQUASH_COMMIT_SHA>`.
- **Undo pushed merge commit & re-merge trap:** `git revert -m 1 <MERGE_SHA>` leaves original commits in history so re-merging silently drops them! Either (A) rebase unit branch with fresh SHAs (`git rebase --no-ff <BASE_BRANCH>`) OR (B) revert the revert commit before merging subsequent fixes.
- **Recover lost commits:** `git reflog -n 20` → `git switch -c recovery-branch "HEAD@{3}"`.
- **Isolate broken commit:** `git bisect start HEAD <LAST_GREEN_TAG> --` → run build/test script returning exit `125` for unbuildable commits → `git bisect reset`.
- **Broken/locked worktrees:** `git worktree repair <paths...>` or (after confirming worker exited) `git worktree unlock <path> && git worktree remove <path> && git worktree prune -v`.

---

## 8. Practical Git Command Reference

### 8.1 Discovery Forensics (Hotspots)
- **Windows PowerShell:**
  ```powershell
  git log --since="6 months ago" --name-only --pretty=format:"" | Where-Object { $_ } | Group-Object | Sort-Object Count -Descending | Select-Object -First 25 Count, Name
  ```
- **POSIX / Bash:**
  ```bash
  git log --since="6 months ago" --name-only --pretty=format:"" | grep -v "^$" | sort | uniq -c | sort -rn | head -n 25
  ```
- **Temporal coupling:** `git log -n 20 --stat -- "<SUSPECT_FILE>"`
- **Line churn (90 days):** `git log --since="90 days ago" --numstat --pretty=format:""`

### 8.2 Worktree Lifecycle
```bash
git config extensions.worktreeConfig true
git worktree add --lock --reason "Active unit U1" -b unit/U1-auth ../repo-wt-U1 contracts-v1
git worktree list --porcelain
git worktree unlock ../repo-wt-U1
git worktree remove ../repo-wt-U1
git worktree prune -v
git branch -D unit/U1-auth   # -D after squash merge; -d after merge commit
```

### 8.3 Speculative Conflict Probe & Inspection
```bash
git merge-tree --write-tree --name-only <BASE_BRANCH> <UNIT_BRANCH>
git checkout --conflict=zdiff3 -- <CONFLICT_FILE>
git log --oneline --left-right --merge -p -- <CONFLICT_FILE>
git show ":1:<CONFLICT_FILE>"   # base
git show ":2:<CONFLICT_FILE>"   # ours
git show ":3:<CONFLICT_FILE>"   # theirs
git diff AUTO_MERGE
git diff --check
git range-diff "@{u}" "@{1}" "@"
```
*(Force-pushing — including `--force-with-lease` — is blocked by workspace `branch-guard.js`; do not force-push in this environment.)*

### 8.4 Lockfile Conflict Regeneration Matrix

| Ecosystem | Manifest (Resolve First) | Lockfile Regeneration | Strict Verification |
| --- | --- | --- | --- |
| npm | `package.json` | `npm install --package-lock-only` | `npm ci` |
| pnpm | `package.json` | `pnpm install` | `pnpm install --frozen-lockfile` |
| Yarn Berry | `package.json` | `yarn install` | `yarn install --immutable` |
| Bun | `package.json` | `git checkout --ours bun.lock` then `bun install` | `bun install --frozen-lockfile` |
| Python (`uv`) | `pyproject.toml` | `uv lock` | `uv sync --locked` |
| Rust (`cargo`) | `Cargo.toml` | `git checkout --ours Cargo.lock` then `cargo update --workspace` | `cargo check --locked` |
| Go | `go.mod` | `go mod tidy` | `go mod verify` |
| PHP (Composer) | `composer.json` | `git checkout --ours composer.lock` then `composer update --lock` | `composer validate --strict` |
