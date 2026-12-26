# Technical Requirements Document (TRD)

## Project: Antigravity Workspace Safety Guardrails, Memory Substrate, Behavioral Skills & CodeRabbit Review Gates

### 1. Architectural Interface & Hook Contract
Antigravity executes hook handlers synchronously as subprocesses via `cmd /c` on Windows.
* **Input**: JSON payload streamed via standard input (`process.stdin`).
* **Output**: JSON payload emitted to standard output (`process.stdout`).
* **Execution Working Directory**: Set by Antigravity runtime to the directory containing `hooks.json` (i.e., `.antigravity/`).

---

### 2. Payload Schema Specifications

#### 2.1 Common Input Payload (stdin)
```json
{
  "conversationId": "string",
  "workspacePaths": ["string"],
  "transcriptPath": "string",
  "artifactDirectoryPath": "string",
  "modelName": "string",
  "stepIdx": 10,
  "toolCall": {
    "name": "run_command",
    "args": {
      "CommandLine": "git push origin main",
      "Cwd": "c:\\Users\\..."
    }
  }
}
```

#### 2.2 Stop Hook Contracts
* `lint-enforcer` Stop contract:
  ```json
  { "decision": "continue", "reason": "Unresolved syntax errors exist in modified files." }
  ```
* `open-pr-on-goal` Stop contract:
  ```json
  { "decision": "allow" }
  ```

---

### 3. Hook Execution Matrix

| Hook Name | Event | Matcher | Handler Command | Timeout |
| :--- | :--- | :--- | :--- | :--- |
| `lint-enforcer` | `PostToolUse` | `write_to_file\|replace_file_content\|multi_replace_file_content\|write_file\|edit_file` | `node ./scripts/lint-enforcer.js post-tool` | 20s |
| `lint-enforcer` | `PreToolUse` | `run_command` | `node ./scripts/lint-enforcer.js pre-tool` | 20s |
| `lint-enforcer` | `Stop` | N/A (flat) | `node ./scripts/lint-enforcer.js stop` | 30s |
| `branch-guard` | `PreToolUse` | `run_command` | `node ./scripts/branch-guard.js` | 15s |
| `shell-sandbox` | `PreToolUse` | `run_command` | `node ./scripts/shell-sandbox.js` | 15s |
| `knowledge-injector` | `PreInvocation` | N/A (flat) | `node ./scripts/knowledge-injector.js` | 10s |
| `goal-pr-creator` | `Stop` | N/A (flat) | `node ./scripts/open-pr-on-goal.js` | 30s |

---

### 4. CodeRabbit Review Parser Specification (`parse-coderabbit-review.js`)

#### Input Contract:
- GitHub PR URL (e.g. `https://github.com/owner/repo/pull/12`), PR number, or raw markdown/JSON review payload.

#### Output Contract (`prd.json` format):
```json
{
  "id": "REMEDIATION-001",
  "title": "[CRITICAL] Fix Security Vulnerability in auth.js:42",
  "description": "...",
  "type": "implementation",
  "acceptanceCriteria": [
    "Resolve Security Vulnerability reported at auth.js:42.",
    "Write test verifying edge case or security fix.",
    "Automated test suite exits with code 0."
  ],
  "affectedComponents": ["auth.js"],
  "status": "pending"
}
```

---

### 5. Skills Matrix (`.agents/skills/` — 49 Antigravity-Native Skills)

| Layer | Skills (Count) | Key Progressive-Disclosure Bundles / References |
| :--- | :--- | :--- |
| **Orchestration & Delivery** (6) | `software-engineering-orchestrator`, `to-prd`, `design-an-interface`, `tdd`, `git-guardrails`, `feature-dev` | `orchestration-routing.md`, `structured-output-schemas.md` |
| **Cognitive Discipline** (3) | `think-first`, `simplify`, `surgical-edits` | `safe-file-ops-and-cleanup.md` |
| **Review Gates & Security** (3) | `code-review`, `coderabbit-remediate`, `security-review` | `security-checklists.md` (OWASP 2025, ASVS 5.0, API 2023) |
| **Architecture & Intelligence** (4) | `architecture`, `system-design`, `system-design-architect` (24-file bundle), `codebase-analysis` (+ `references/architecture-and-flow-discovery.md`) | `stack-detection-matrix.md`, `validate_architecture.py` |
| **Backend, Data & Resilience** (3) | `backend-and-api-development`, `database-development`, `error-handling-and-concurrency` | RFC 9457, Expand-and-Contract, structured concurrency |
| **Debugging & Perf** (4) | `debug`, `build-and-dependency-debugging`, `boundary-debugging`, `performance-debugging` (+ `references/scalability-and-optimization.md`) | `debugging-and-profiling-matrix.md` |
| **Testing & Quality** (3) | `testing-strategy`, `regression-and-failure-triage`, `coverage-and-validation` | `testing-and-doubles-guide.md`, `verification-commands.md` |
| **Ops, Docs, Maint. & Parallel** (9) | `tech-debt`, `documentation`, `changelog-and-doc-sync`, `deploy-checklist`, `reference-verified-cleanup`, `configuration-and-environment`, `dependency-audit-and-updates`, `migration-and-deprecation`, `parallel-dev-orchestrator` (`SKILL.md` + 2 `references/`) | `legacy-and-build-assessment.md`, `documentation-and-adr-templates.md`, `api-and-architecture-docs-guide.md` |
| **UI/UX Engineering Toolkit** (14) | `ui-research`, `information-architecture`, `ui-design`, `design-system`, `responsive-design`, `accessibility-audit`, `frontend-ui`, `ui-performance`, `interaction-design`, `ui-review`, `ui-refactor`, `ui-polish`, `ui-new-product`, `ui-release-gate` | `ui-principles.md`, `accessibility-checklist.md`, `responsive-design-guide.md`, `performance-checklist.md`, `visual-quality-checklist.md`, `design-tokens-dtcg-guide.md` |

All 49 skill descriptions obey a `<= 280` character context budget enforced by `scripts/audit-skills.js` and `tests/test-hooks.js`. `knowledge-injector.js` debounces on `invocationNum === 0` and emits `systemMessage` (replacing deprecated `ephemeralMessage`).

---

### 6. Two-Layer Skill-Efficiency Verification Specification
- **Layer A — Static Audit (`scripts/audit-skills.js`, `npm run audit:skills`, executed inside `npm test`):** Validates YAML frontmatter, `<= 280`-char descriptions, broken and ambiguous cross-skill references, duplicate skill names, `orchestration-routing.md` tokens, negative-boundary ratchet (`<= 13` descriptions without negative boundaries), conditional `codebase-analysis` prerequisites, and stale paths (`development/*`, foreign placeholders).
- **Layer B — Behavioral Benchmark (`tests/skill-benchmark.json` + `scripts/score-skill-benchmark.js`, `npm run eval:skills`):** 20 blind zero-hint tasks (`defaultRepeats: 3`) scoring Activation Precision (penalizing `unnecessary` only), Activation Recall (`necessary` only), Skill Activation Necessity, Context Overhead vs. task budget, Instruction Adherence, and Task Correctness. Pilot baseline (`N=4`, `1` repeat each) recorded in `tests/skill-benchmark-baseline.json`.
