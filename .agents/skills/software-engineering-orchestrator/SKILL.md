---
name: software-engineering-orchestrator
description: >-
  Plans, routes, and sequences multi-step engineering tasks across the minimal subset of workspace skills, delegating Git ops to git-guardrails and parallel worktrees to parallel-dev-orchestrator. Use for cross-domain or unfamiliar tasks.
---

# Software Engineering Orchestrator

## 1. Purpose
Convert an unstructured engineering request into a disciplined, minimal, dependency-ordered execution plan across the 49 workspace skills in `.agents/skills/`, ensuring architectural consistency, deterministic verification, and clean handoffs to `git-guardrails` (single-branch Git ops) and `parallel-dev-orchestrator` (multi-branch worktrees and wave integration).

## 2. Invocation Conditions
- User requests span multiple engineering domains (e.g., auth hardening, feature delivery across API/DB/UI, incident debugging + regression prevention, legacy refactoring, release readiness).
- The target repository is unfamiliar and requires structured reconnaissance before modifying code.
- Multiple independent tasks may run in parallel and need interface-contract alignment and write-scope partitioning.

## 3. Inputs, Outputs & Prerequisites
- **Required Inputs:** User engineering request/goal; target repository root path; explicit constraints (scope limits, deadlines, zero-downtime rules, read-only vs. modify mode).
- **Expected Outputs:** Execution plan (selected skills, rationale for exclusions, wave DAG, parallel safety proof); synthesized results from invoked skills; deterministic verification evidence; Git/parallel handoff packet when Git writes are needed; consolidated engineering report (`../../references/structured-output-schemas.md`).
- **Prerequisites:** Read `GEMINI.md` and `../../references/orchestration-routing.md`. Probe runtime capabilities (`../../references/stack-detection-matrix.md`) before invoking tool-dependent steps.

## 4. Execution Procedure
1. **Parse Intent & Constraints:** Extract functional goals, non-functional requirements (security, performance, compatibility, zero-downtime), and whether file modifications are authorized. Ask at most 3 focused clarifying questions ONLY if ambiguity risks wrong architecture or destructive work.
2. **Inspect Repository State (Read-Only):** Run `git status --short` (if Git available) to record pre-existing dirty/untracked files as protected paths. Check `.antigravity/graph.json`, `docs/adr/`, `AGENTS.md`, `GEMINI.md`, and technology stack (`../../references/stack-detection-matrix.md`).
3. **Classify Task & Select Minimal Skill Subset:** Map the request using the Task-Type Routing Matrix in `../../references/orchestration-routing.md`. Justify every selected skill and omit unnecessary ones (target 2–6 skills for standard tasks, <=9 for major multi-module initiatives; never bulk-load).
4. **Construct Dependency DAG & Wave Plan:**
   - **Wave 0 (Read-Only Discovery):** Schedule read-only intelligence/audit skills in parallel when independent.
   - **Wave 1 (Contracts & Safety Nets):** Schedule schema/API contracts (`design-an-interface` / `system-design-architect`) and characterization tests (`regression-and-failure-triage`) before refactoring or parallel implementation.
   - **Wave 2 (Implementation):** Serialize mutating skills by default. If parallel implementation across modules is safe and beneficial, verify `owned_write_paths(A) ∩ owned_write_paths(B) == ∅` and hand off to `parallel-dev-orchestrator` BEFORE dispatching parallel workers.
   - **Wave 3 (Integration Verification & Doc Sync):** Schedule deterministic build/lint/test verification, Graphify refresh if code changed, and documentation sync.
5. **Execute Waves with Handoff Discipline:** Pass explicit inputs, protected dirty paths, relevant ADRs, and expected output schema to each invoked skill. Validate each skill's completion criteria before advancing to dependent waves.
6. **Guard Shared Interfaces & Cross-Skill Integration:** Propagate exact verified contracts downstream when upstream skills alter types, schemas, endpoints, or configs; reject silent contract drift.
7. **Hand Off Git Operations:** At every Git write boundary (branching, commits, conflict resolution, parallel coordination, integration merges, PRs), emit the Git handoff packet (`../../references/structured-output-schemas.md`) and follow **`git-guardrails`** (single branch) or **`parallel-dev-orchestrator`** (multi-branch worktrees).
8. **Run Clean-Context Final Verification:** Verify modified files against `GEMINI.md` (zero weakened tests, zero suppressed errors, zero unvetted dependencies, protected dirty files untouched) and re-run impacted deterministic verification commands (`../../references/verification-commands.md`).
9. **Emit Consolidated Report:** Synthesize verified facts, exact file diffs, verification evidence, Git handoffs, and honest residual risks.

## 5. Decision-Making Rules
- **IF** request is narrow and single-skill (e.g., "review this diff", "update CHANGELOG.md") -> route directly to that single skill without multi-wave orchestration overhead.
- **IF** two mutating tasks touch overlapping files or shared registries/lockfiles -> serialize them into sequential waves; never allow concurrent edits in one working tree.
- **IF** a refactor targets untested legacy code -> force `regression-and-failure-triage` (characterization tests) before `simplify`.
- **IF** task is primarily UI/UX greenfield or redesign -> delegate to `ui-new-product` or `ui-refactor` (and `AGENTS.md` + UI rules).
- **IF** baseline build/tests are already failing before edits -> record baseline failures transparently and do not mask or attribute them to new work.
- **IF** any specialist skill returns `BLOCKED` or hits the 3-retry cap -> halt dependent waves and escalate with concrete diagnostics rather than guessing around the failure.

## 6. Safety Constraints & Failure Handling
- **Safety Constraints:** Enforce all invariants in `GEMINI.md`. Inside this orchestrator, perform read-only Git inspections only; delegate all branch/commit/merge/worktree/PR actions to `git-guardrails` or `parallel-dev-orchestrator` (never bypass `branch-guard.js`).
- **Failure Handling:** Cap repair loops at 3 failed attempts per wave. If a subagent/worker capability is unavailable, execute waves sequentially in the current session using strict scope isolation. If a required tool (Docker, scanner, compiler) is missing, degrade gracefully and label affected checks `UNVERIFIED`.

## 7. Validation & Completion Criteria
- **Validation Criteria:** Every invoked skill meets its own completion criteria; all changed files pass stack build/typecheck/lint/test checks (or are explicitly labeled `UNVERIFIED` with exact commands); zero pre-existing dirty files outside scope were altered.
- **Completion Criteria:** User goal is satisfied (or blocker cleanly escalated), execution plan and skill outputs are reconciled, Git handoff is completed or emitted where needed, and the final report conforms to `../../references/structured-output-schemas.md`.

## 8. Reporting Format
Produce the Standard Skill Execution Report (`../../references/structured-output-schemas.md`) augmented with a compact **Wave Execution Summary Table** (`Wave | Skills Invoked | Mode (Parallel/Seq) | Gate Status | Key Artifact`) and any **Git Handoff Packet**.

## 9. Related Skills & Non-Use Conditions
- **Related Skills:** Routes across all 49 workspace skills via `../../references/orchestration-routing.md`; delegates Git ops to `git-guardrails` and parallel worktrees to `parallel-dev-orchestrator`.
- **Do NOT Use When:** The user asks a pure conceptual programming question unrelated to a repository, requests a Git-only operation (use `git-guardrails`), requests parallel worktree management alone (use `parallel-dev-orchestrator`), or explicitly invokes a single specialized skill for a self-contained task.
