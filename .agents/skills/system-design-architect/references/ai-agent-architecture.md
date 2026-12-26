# Architecture for Parallel AI Coding Agents (Antigravity Edition)

Load this reference during Phase 6 (Prepare Implementation) whenever deciding whether and how to partition engineering work across parallel agents or contributors.

## 1. Empirical Reality: Why Parallel Coding Agents Fail

- **Coordination Outweighs Raw Coding Speed:** A secondary engineering analysis citing the UC Berkeley MAST taxonomy (1,642 execution traces) attributes **44.2%** of multi-agent failures to system design/specification flaws, **32.3%** to inter-agent misalignment, and **23.5%** to weak verification. CooperBench (>600 collaborative tasks, cited in `arXiv:2607.21909`) independently demonstrates a major coordination penalty even with strong individual models.
- **Authority Conflicts vs. Integration Conflicts (Claim Plane Model):** Git worktrees isolate *files on disk*, not *shared semantics*. Waiting for Git merge catches late **integration conflicts** after spending inference and test budgets. Preventing **authority conflicts** means verifying disjoint write ownership and compatible contract premises *before* mutations begin.
- **Concrete Failure Modes to Prevent:**
  1. *Shared-hub collisions:* Multiple parallel lanes editing central route registries, shared type barrels, migrations, or lockfiles.
  2. *Green-suite semantic drift:* Branch A writes `vendorId` while Branch B expects `supplierId`; both branches pass isolated unit tests and fail post-merge.
  3. *Helpful-agent scope creep:* A builder refactors an adjacent shared utility outside its assignment, colliding with sibling branches.
  4. *Shallow self-verification:* A builder weakens assertions or mocks broken dependencies to declare its own work passing.
  5. *Human review bottleneck:* Spawning 6+ concurrent lanes dumps large simultaneous diffs onto reviewers, causing backlog or rubber-stamped defects.

## 2. When a Single Sequential Agent Beats Parallel Agents

Do **not** parallelize when any of the following apply:
1. **Exploratory architecture / early design:** Boundaries and data models are still emerging—one interactive sequential session converges faster.
2. **Tightly coupled single-module refactor:** Files inside one auth engine, state machine, or core query layer depend mutually on each other; forced splits create thrash.
3. **Small tasks (<30 minutes):** Contract setup, worktree spin-up, and multi-branch integration outweigh execution savings.
4. **Overlapping file ownership:** Practitioner reports indicate overlapping parallel edits sharply degrade task success rates (reported around ~30% drops in community summaries); serialize whenever two tasks touch the same files.

## 3. Contract-First Branching Protocol (Wave 0 -> Wave N)

1. **Wave 0 (Sequential Contract Commit on `main`):** Before fanning out parallel workers, land and verify all shared boundary artifacts sequentially:
   - Shared module interfaces/ports, OpenAPI/Protobuf/JSON schemas, DB migration stubs, top-level route skeletons, and shared contract fixtures.
2. **Freeze Shared Hubs:** Mark shared contract directories, lockfiles, and app-shell bootstrap files **read-only (Frozen Shared Surfaces)** during parallel execution. Parallel builders must never edit frozen contracts unilaterally—surface missing fields to the architect for a controlled Wave 0 patch.
3. **Claim-Plane Scope Model per Work Package:**
   - **Committed Write Scope:** Exact files/directories this worker exclusively owns (zero overlap across concurrent lanes).
   - **Contingent Scope (Read Premise):** Files read or potentially needed later; never mutated without explicit architect promotion and re-admission.
   - **Explicit Negative Constraints:** Frozen hubs and sibling directories strictly forbidden from modification.
4. **Cap Concurrency:** Limit parallel waves to **2–4 concurrent work packages** so diffs stay reviewable (<300–400 LOC where practical).
5. **Pre-Flight Gate:** Validate every wave mechanically before execution:
   `python3 scripts/validate_architecture.py work-packages <dir-or-manifest>`

## 4. Runtime & Git Worktree Isolation Rules

A Git worktree isolates working files, **not** running infrastructure:
- **Per-Worktree Resource Isolation:** Assign every concurrent lane its own **port block** (`WP-01: 3101`, `WP-02: 3102`), isolated **database schema/container** (or temp SQLite file), and distinct **cache prefix**. Verify by running two lanes' test suites concurrently; cross-test flakiness indicates an unisolated shared resource.
- **Merge Order Rule:** Merge strictly in topological DAG order: **Wave 0 (Contracts) -> Providers -> Consumers**. Execute the full integration test suite after *every single merge*, never once at the end.
- **Disk Hygiene:** Linked worktrees share `.git` objects but duplicate `node_modules` and build caches (a Dec 2026 practitioner audit found 19 stale agent worktrees consuming ~17 GB). Prune completed worktrees promptly (`git worktree remove` + `git worktree prune`; Antigravity auto-cleans temporary subagent worktrees on termination).

## 5. Selecting the Right Google Antigravity Execution Pattern

| Task Profile | Antigravity Native Mechanism | Architectural Usage |
| :--- | :--- | :--- |
| Resolving open trade-offs before design | `/plan /grill-me` | Phase 1 scoping interview + reviewable written plan artifact before edits. |
| Sequential Wave 0 contracts / coupled refactor | Single Agent (or Orchestrator) | Land frozen boundary contracts and shared skeletons cleanly on `main`. |
| 2–4 clean, disjoint implementation lanes | `invoke_subagent` (`Workspace: branch`) or `/swarm` | Each named worker receives one 9-part Work Package; `/swarm` adds a shared live message board and dedicated `@verifier`. |
| Long-horizon multi-milestone project/migration | `/teamwork` | Scoping interview + `Project Orchestrator`, read-only `Explorers`, disjoint `Workers`, and adversarial `Critic`/`Challenger`/`Auditor` gates. |
| One deep, hard bug, race condition, or algorithm | `/boost` | Iterative worker/challenger deep-reasoning pipeline (not for broad feature fan-out). |
| Repeatable fan-out audits across many files | `/run-workflow` | Python `parallel()` / `pipeline()` orchestration returning schema-typed findings. |
| Independent PR / Phase 7 drift verification | Fresh-context read-only subagents (`Team of Reviewers`) | Split review into dedicated lenses (contracts/coupling, security/BOLA, DB/performance, edge-case tests)—practitioner evaluations report specialized lenses catch substantially more defects than one generic checklist. |
