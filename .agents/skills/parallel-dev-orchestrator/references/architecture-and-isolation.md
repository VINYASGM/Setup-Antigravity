# Parallel Development: Architecture, Contracts, Isolation & Handoffs (Phases 3–7)

Load on demand from `parallel-dev-orchestrator`. Aligns strictly with `git-guardrails` and `.antigravity/scripts/branch-guard.js` (no direct commits/pushes to protected branches; no force pushes).

---

## 1. Architecture Selection & Coupling Rules (Phase 3)

| Project Profile | Recommended Decomposition Strategy | Boundary Enforcement Tooling | Anti-Pattern to Avoid |
| --- | --- | --- | --- |
| Small existing app (2–4 contributors adding features) | **Vertical Slice / Feature-based** inside existing repo | Folder boundary lint (`eslint-plugin-boundaries`, `dependency-cruiser`, `import-linter`) | Splitting one feature across horizontal layer owners (`controllers/` vs `services/` vs `repos/`) |
| New medium/large app (4–8 contributors) | **Enforced Modular Monolith** (bounded contexts, narrow public API, per-module schema ownership) | `dependency-cruiser` / Nx / Turborepo (JS/TS), `import-linter` (Python), `ArchUnit` / Spring Modulith (JVM), `Packwerk` (Ruby), `internal/` packages (Go) | Greenfield microservices before domain boundaries stabilize |
| Mature complex codebase (targeted modifications) | **Coupling-aware seam decomposition** + **Branch by Abstraction** for shared refactors | Characterization tests + existing CI + `CODEOWNERS` (when present) | Assigning temporally coupled files or churn hotspots to concurrent contributors |
| Multi-team / strict compliance / polyglot runtime / independent scaling | **Bounded Services** (monorepo when contracts co-evolve; polyrepo when access/release isolation dominates) | Contract tests (`oasdiff`, `buf breaking`, Pact) + ephemeral sandboxes | Shared database across services ("distributed monolith") |

### Shared Infrastructure & Coupling Rules
1. **Temporal Coupling Rule:** Never assign two files with high historical co-change coupling to parallel units. Place them in the same unit, decouple them first in Wave 0, or sequence them in consecutive waves.
2. **Single Owner for Shared Bottlenecks:** Assign one Platform / Integrator owner in Wave 0 for root build/CI configuration, shared dependency manifests/lockfiles, database baseline migrations, and shared route/DI entrypoints (preferring per-module auto-registration over a contended registry file).
3. **Avoid Shared Business-Logic Dumping Grounds:** Do not create generic `shared/` or `utils/` modules holding business logic. Extract shared logic only when multiple units enforce the exact same invariant that must evolve in lockstep.
4. **Immutable ADRs:** Record every cross-cutting decision in `docs/adr/NNNN-<decision>.md` following `docs/adr/README.md` (and `system-design-architect/templates/architecture-decision-record.md` for Type 1 decisions). Never mutate an accepted ADR — supersede it with a new numbered ADR.

---

## 2. Unit Specification Schema & Disjoint Write-Set Gate (Phase 4)

Every unit recorded in `.orchestration/state.json` must define:

| Field | Required Specification |
| --- | --- |
| `unit_id` & `name` | Unique identifier and short slug (e.g., `U1-auth`, `U2-dashboard-ui`) |
| `responsibility` | Exact behavioral deliverable owned by this unit |
| `independence_rationale` | Why this unit builds and tests without concurrent writes from peer units |
| `owned_write_paths` | Exact directories/files this contributor may create or edit |
| `read_only_paths` | Frozen contracts, ADRs, and upstream public interfaces (immutable) |
| `forbidden_paths` | Other units' owned paths, root lockfiles (unless Platform owner), CI configs, shared registries |
| `upstream_deps` & `downstream_deps` | Explicit unit IDs consumed from and feeding into |
| `required_interfaces` | Paths and version tags of contracts provided and consumed |
| `inputs_outputs` | Request/event/data inputs and guaranteed outputs/error envelopes |
| `testing_requirements` | Exact unit, characterization, and contract tests required |
| `integration_wave` | Topological wave (`0` = contracts/platform, `1` = foundational providers + mocked consumers, `2` = live-wired dependents, `3` = system E2E) |
| `integration_conditions` | Preconditions before merging (e.g., `contracts-v1 tagged`, `U1 merged`, `oasdiff clean`) |
| `completion_criteria` | Falsifiable, command-verifiable acceptance criteria |

**Disjoint Write-Set Gate:** For every pair `(A, B)` in the same wave:
1. Verify `owned_write_paths(A) ∩ owned_write_paths(B) == ∅`.
2. Verify no unit's `owned_write_paths` intersects any frozen contract path or another unit's `forbidden_paths`.
3. Resolve any overlap by merging units, extracting the seam to Wave 0, or moving one unit to the next wave.

---

## 3. Interface & Contract Management (Phase 5)

Freeze minimal, intention-revealing boundary contracts in **Wave 0** before parallel coding starts.

| Boundary Type | Contract Artifact | Deterministic Validation & Breaking Check | Mock / Stub Implementation |
| --- | --- | --- | --- |
| REST / HTTP API | OpenAPI 3.1+ (`contracts/openapi.yaml`) + **RFC 9457** Problem Details error schema | Spectral / Redocly lint + `oasdiff breaking` + response schema tests | Prism or Microcks mock server; MSW (`onUnhandledRequest: 'error'`) |
| GraphQL API | GraphQL SDL (`contracts/schema.graphql`) | GraphQL Inspector diff + query validation | Schema-driven mocks / MSW `graphql` handlers |
| gRPC / Protobuf | `.proto` schemas (`contracts/proto/`) | `buf lint` + `buf breaking` | Generated stubs / Microcks |
| Async Events / Queues | AsyncAPI + JSON Schema (`contracts/events/`) | Ajv / schema compatibility checks + transactional outbox spec | Typed in-memory event bus + fixture payloads |
| In-Process Modules | Public module API files (`src/modules/<name>/api.*`), interfaces, DI ports | `dependency-cruiser`, `eslint-plugin-boundaries`, `import-linter`, `ArchUnit`, `Packwerk`, typechecker | In-memory fake/stub implementing frozen interface |
| Database Schema | Versioned baseline migrations + schema ownership map (`contracts/db-schema.md`) | Single migration head test + SQL safety linter (`squawk`) | Ephemeral DB branch, Testcontainers, or isolated schema |
| UI & Shared Types | Shared type definitions (`contracts/types.*`) & component prop interfaces | Language typechecker (`tsc --noEmit`, `mypy`, `cargo check`) | Typed fixtures + MSW handlers |
| Dependencies & Integration | Frozen lockfile baseline + `contracts/integration-agreements.md` (auth headers, pagination, error codes, env vars) | Strict lockfile install (`npm ci`, `uv sync --locked`) | `.env.example` |

### Wave 0 Contract Freeze Procedure
1. Author Wave 0 artifacts, happy-path AND failure-case examples (`400/401/403/404/422/500`, empty lists, timeouts), and mocks.
2. For evolving relational databases, plan breaking transitions with **Expand and Contract**: Wave 0 *Expands* (nullable columns/new tables, `lock_timeout`, concurrent indexes); Waves 1–2 *Migrate* (dual-write, batched backfill, read switch behind feature flag); post-soak release *Contracts*.
3. Validate contracts with linters, typecheckers, and mock startup checks.
4. **Branch-safe commit:** Land Wave 0 on a dedicated branch (`contracts/v1` or `feature/wave0-contracts`), open/merge a PR into `<BASE_BRANCH>` (NEVER commit directly to protected `main`/`master` per `branch-guard.js`), tag `git tag -a contracts-v1 -m "Freeze Wave 0 interface contracts"`, and store each contract's path and blob OID (`git rev-parse HEAD:<path>`) in `.orchestration/state.json`.

### Contract Change Request (CCR) Protocol
1. **Contributor Escalation:** If a contract needs changing, STOP and submit a CCR with path, proposed diff, justification, and breaking-change impact.
2. **Triage:** Run `oasdiff breaking`, `buf breaking`, GraphQL Inspector, or typechecker against the proposed diff.
3. **Non-Breaking / Additive:** Land via `contracts/v1.1` branch + PR, tag `contracts-v1.1`, regenerate types/mocks, notify consumers.
4. **Breaking:** Pause impacted downstream units, confirm product impact, update contract + types + mocks + ADR, land via `contracts/v2` branch + PR, tag `contracts-v2`, sync unit branches locally before resuming.
5. **Unauthorized Post-Hoc Edit:** Reject the merge immediately; either revert unauthorized drift to `contracts-v1` or execute formal CCR triage.

---

## 4. Contributor Allocation (Phase 6A)
1. **Platform / Integrator Owner (Single Owner):** Owns Wave 0 scaffolding, frozen contracts, root manifests/lockfiles, shared CI/configs, and wave integration merges.
2. **Stream-Aligned Feature Units:** Assign AI coding agents to well-bounded, contract-specified units with disjoint write paths and fast deterministic tests. Assign humans (or human-supervised pairs) to ambiguous product design, security/auth threat modeling, high-risk legacy refactoring, and semantic conflict decisions.
3. **Ownership Enforcement:** Map owned paths into `.github/CODEOWNERS` or `.gitlab/CODEOWNERS` when using a remote forge (note: GitHub `CODEOWNERS` does not support `!` negation, `[ ]` ranges, or `\#` escaping).
4. **Concurrency Cap:** Cap active parallel coding-agent lanes at **2–4** (aligned with `system-design-architect`); expand only when review and CI keep pace within one development cycle.

---

## 5. Git Isolation & Runtime Protocol (Phase 6B)

| Contributor & Host Topology | Selected Isolation | Setup Notes |
| --- | --- | --- |
| Parallel AI agents on same machine, **NO `.gitmodules`** | **Git Worktrees** (`../<repo>-wt-<unit_id>`) + Runtime Isolation | Shares one `.git` object store; prevents concurrent overwrites |
| Parallel AI agents on same machine, **WITH `.gitmodules`** | **Separate Local Clones** (or per-unit containers) | Mandatory — Git worktree submodule support is incomplete |
| Multiple humans on separate workstations | **Short-lived Feature Branches** (`feature/*` / `unit/*`) | Host provides filesystem and runtime isolation |
| External / untrusted contributors | **Fork-and-PR Workflow** | Inspect fork diff before protected CI |
| Polyglot toolchains / strict sandboxing | **Containerized Workspaces / DevContainers** + ephemeral DB | Set `worktree.useRelativePaths true` or mount `$GIT_COMMON_DIR` |

### Runtime & State Isolation (Mandatory per Local Worktree/Clone)
Worktrees isolate **tracked files, `HEAD`, and index only** — NOT `.env`, deps, ports, DBs, Docker Compose, or `git stash`:
1. Enable `git config extensions.worktreeConfig true` (never share `core.worktree`, `core.bare=true`, or `core.sparseCheckout`).
2. Lock active agent worktrees: `--lock --reason "Active unit <unit_id>"`.
3. Copy `.env.example` (never production secrets) into workspace root; never stage `.env*`.
4. Deterministic non-colliding ports: `SERVICE_PORT = BASE_PORT + (UNIT_INDEX * 10) + SERVICE_OFFSET` (Unit 1: web `3010`, api `8010`, db `5442`; Unit 2: web `3020`, api `8020`, db `5452`).
5. Namespace Docker Compose: `COMPOSE_PROJECT_NAME=<project>-<unit_id>`, remove hardcoded `container_name:`, parameterize host ports.
6. Isolate DB state via per-worktree Docker DB, Testcontainers, separate Postgres schema/template DB, or DB branch.
7. Run strict lockfile install inside each workspace (avoid symlinking mutable `node_modules`). Run `git lfs pull` when LFS is active.
8. **Forbid `git stash` inside worktrees** (stashes are shared in `$GIT_COMMON_DIR`) — commit WIP to the unit branch instead.

### Branching & Merge Method Selection
- **Web/SaaS, APIs, parallel AI sprints (Default):** GitHub Flow / short-lived trunk-based (hours to `<= 1 day`) with protected `main`/`master` and feature flags.
- **Multi-environment (`staging` → `prod`) or maintained release lines:** GitLab Flow (fix upstream first, backport via `git cherry-pick -x`).
- **Scheduled multi-version enterprise releases (only if already repo standard):** Git Flow.
- **Merge methods:** **Squash Merge** (default for AI/short-lived units: 1 atomic commit, clean revert without re-merge trap); **Merge Commit (`--no-ff`)** (auditability, beware `git revert -m 1` re-merge trap); **Rebase and Merge** (linear history, never rebase pushed shared branches). Enable Merge Queue / Merge Trains when `>= 4` concurrent branches are active.
- **Branch & Commit Naming:** `feature/*`, `fix/*` (`git-guardrails`), `contracts/<ver>`, `unit/<id>-<slug>`, `integrate/wave-<N>`. Conventional Commits (`feat(scope):`, `fix(scope):`, `refactor(scope):`, `test(scope):`, `chore(scope):`).

---

## 6. Contributor Handoff & Completion Templates (Phase 7)

Save each packet to `.orchestration/handoffs/<unit_id>.md`.

### Contributor Task Handoff Packet
```markdown
# Contributor Handoff Packet — <UNIT_ID>: <UNIT_NAME>

## 1. Assignment Metadata
- **Unit ID:** `<UNIT_ID>` | **Wave:** `<N>` | **Contributor:** `<Human | AI Agent>`
- **Base Branch / Tag:** `<BASE_BRANCH>` @ `<BASE_SHA>` (`contracts-v1`)
- **Working Branch:** `unit/<UNIT_ID>-<short-slug>`
- **Workspace Path:** `<WORKTREE_OR_CLONE_PATH>`

## 2. Context & Standing Rules
- **System Summary:** <2–3 sentences>
- **Read First:** `GEMINI.md`, `AGENTS.md` (if UI), `docs/adr/`
- **Relevant ADRs:** <`docs/adr/NNNN-*.md` + 1-line decision each>

## 3. Responsibility & Technical Spec
- **Objective / Deliverables:** <Concrete list>
- **Inputs & Expected Outputs:** <Payloads, signatures, RFC 9457 error shapes>
- **Explicit Non-Goals:** <Boundaries preventing sibling overlap>

## 4. File Ownership
- **OWNED WRITE PATHS:** `<paths/**>`
- **READ-ONLY PATHS:** `<contracts/**>`, `<docs/adr/**>`, `<upstream public interfaces>`
- **FORBIDDEN PATHS:** Other units' paths, root manifests/lockfiles (unless owned), shared registries, CI workflows, `CODEOWNERS`

## 5. Dependencies & Frozen Contracts
- **Upstream / Downstream:** `<Unit IDs>`
- **Contracts Provided / Consumed:** `<path + tag + mock command>`
- **CCR Rule:** Never edit frozen contracts; submit a CCR instead.

## 6. Isolated Runtime & Ports
- **Install:** `<strict cmd>` | **Ports:** `APP=<PORT> API=<PORT> DB=<PORT>`
- **Compose:** `COMPOSE_PROJECT_NAME=<project>-<UNIT_ID>` | **DB:** `<isolated target>`

## 7. Required Verification
1. Lint / boundary check: `<cmd>`
2. Build / typecheck: `<cmd>`
3. Unit & characterization tests: `<cmd>` (never delete or weaken existing tests)
4. Contract conformance: `<cmd>`
5. Scope audit: `git diff --name-only <BASE_SHA>...HEAD` (only Owned Write Paths)

## 8. Git Hygiene (`git-guardrails` & `branch-guard.js`)
- Stay on `unit/<UNIT_ID>-<short-slug>` inside `<WORKSPACE_PATH>`.
- Conventional Commits; never stage `.env*`, keys, `prd.json`, or temp tests.
- **NEVER** commit/push directly to protected branches (`main`/`master`/`prod*`/`release*`/`stable*`), **NEVER** force-push (including `--force-with-lease`), **NEVER** use `git stash` in a linked worktree.
- Stop and escalate if needing Forbidden/Read-Only edits, hitting contract ambiguity, missing deps, or failing the same fix 3 times.

## 9. Completion
Return the Completion Report JSON below.
```

### Contributor Completion Report
```json
{
  "unit_id": "<UNIT_ID>",
  "status": "READY_FOR_INTEGRATION | BLOCKED | CCR_REQUIRED",
  "branch": "unit/<UNIT_ID>-<short-slug>",
  "head_sha": "<40-char commit SHA>",
  "base_sha": "<commit SHA branched from>",
  "files_changed": ["<output of git diff --name-only>"],
  "outside_owned_scope": false,
  "dependencies_added": [],
  "contracts_verified": ["<contract path + tag>"],
  "verification_evidence": [
    {"check": "build", "command": "<cmd>", "exit_code": 0, "summary": "<concise output>"},
    {"check": "tests", "command": "<cmd>", "exit_code": 0, "summary": "<N passed, 0 failed>"}
  ],
  "ccr_or_blockers": [],
  "notes_for_integrator": "<feature flags, migration notes, edge cases>"
}
```
