# Context & Workspace Environment

## Environment Specifications
- **Operating System**: Windows 11 (AMD64)
- **Shell**: Windows PowerShell 5.1 / cmd.exe (Hooks dispatched via `cmd /c` on Windows)
- **Project Root**: `c:\Users\Vinyas G M\OneDrive\Desktop\Setup-Antigravity`
- **Antigravity Customization Root**: `.agents/` (primary) & `.antigravity/` (hooks/scripts/graph mirror)
- **Node.js**: v22.20.0
- **Python**: 3.13.7 (`python` binary on Windows; `python3` on POSIX)
- **Git**: 2.52.0.windows.1 (unborn branch `master`, no commits yet)

## Key Components & Subsystems

### 1. Unified Antigravity Skills Suite (49 Skills + 17 Shared References)
Located in [.agents/skills/](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Setup-Antigravity/.agents/skills/) and registered in [.agents/skills.json](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Setup-Antigravity/.agents/skills.json):
- **Core, Architecture & Engineering (35)**: `software-engineering-orchestrator`, `to-prd`, `design-an-interface`, `tdd`, `git-guardrails`, `feature-dev`, `think-first`, `simplify`, `surgical-edits`, `code-review`, `coderabbit-remediate`, `security-review`, `architecture`, `system-design`, `system-design-architect` (24-file bundle), `codebase-analysis` (+ `references/`), `backend-and-api-development`, `database-development`, `error-handling-and-concurrency`, `debug`, `build-and-dependency-debugging`, `boundary-debugging`, `performance-debugging` (+ `references/`), `testing-strategy`, `regression-and-failure-triage`, `coverage-and-validation`, `tech-debt`, `documentation`, `changelog-and-doc-sync`, `deploy-checklist`, `reference-verified-cleanup`, `configuration-and-environment`, `dependency-audit-and-updates`, `migration-and-deprecation`, `parallel-dev-orchestrator` (`SKILL.md` + 2 `references/`).
- **UI/UX Engineering Toolkit (14)**: `ui-research`, `information-architecture`, `ui-design`, `design-system`, `responsive-design`, `accessibility-audit`, `frontend-ui`, `ui-performance`, `interaction-design`, `ui-review`, `ui-refactor`, `ui-polish`, `ui-new-product`, `ui-release-gate`.
- **Shared On-Demand References (17)** in [.agents/references/](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Setup-Antigravity/.agents/references/): 6 UI/UX guides + 11 engineering/orchestration guides (`stack-detection-matrix.md`, `verification-commands.md`, `debugging-and-profiling-matrix.md`, `security-checklists.md`, `testing-and-doubles-guide.md`, `safe-file-ops-and-cleanup.md`, `documentation-and-adr-templates.md`, `structured-output-schemas.md`, `orchestration-routing.md`, `legacy-and-build-assessment.md`, `api-and-architecture-docs-guide.md`).
- **Agents (3)** in `.agents/agents/`: `principal-architect.md`, `ui-auditor.md`, `design-token-architect.md`.
- **Rules**: Always-on [GEMINI.md](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Setup-Antigravity/GEMINI.md) & [AGENTS.md](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Setup-Antigravity/AGENTS.md); scoped `.agents/rules/knowledge-substrate.md` (`model_decision`), `architecture-governance.md` (`model_decision`), `design-decisions-protocol.md` (`model_decision`), `ui-craft-standards.md` (`glob`).

### 2. Project Settings, Knowledge Mounting & Lifecycle Hooks
- **Settings**: [.antigravity/settings.json](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Setup-Antigravity/.antigravity/settings.json) & [.agents/settings.json](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Setup-Antigravity/.agents/settings.json) (`name: "setup-antigravity"`).
- **Hooks Config**: [.antigravity/hooks.json](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Setup-Antigravity/.antigravity/hooks.json) & [.agents/hooks.json](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Setup-Antigravity/.agents/hooks.json).
- **Hook Scripts**:
  - [.antigravity/scripts/branch-guard.js](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Setup-Antigravity/.antigravity/scripts/branch-guard.js)
  - [.antigravity/scripts/shell-sandbox.js](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Setup-Antigravity/.antigravity/scripts/shell-sandbox.js)
  - [.antigravity/scripts/lint-enforcer.js](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Setup-Antigravity/.antigravity/scripts/lint-enforcer.js)
  - [.antigravity/scripts/knowledge-injector.js](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Setup-Antigravity/.antigravity/scripts/knowledge-injector.js) (debounced `invocationNum === 0`, `systemMessage`)
  - [.antigravity/scripts/open-pr-on-goal.js](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Setup-Antigravity/.antigravity/scripts/open-pr-on-goal.js) (dynamic base branch, `@coderabbitai review`)
- **UI Linter (unwired CLI/optional hook)**: [scripts/ui-lint-hook.js](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Setup-Antigravity/scripts/ui-lint-hook.js).
- **Skill-Efficiency Gates**: [scripts/audit-skills.js](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Setup-Antigravity/scripts/audit-skills.js) (`npm run audit:skills`, Layer A in `npm test`), [scripts/score-skill-benchmark.js](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Setup-Antigravity/scripts/score-skill-benchmark.js) (`npm run eval:skills`, Layer B), [tests/skill-benchmark.json](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Setup-Antigravity/tests/skill-benchmark.json), and [tests/skill-benchmark-baseline.json](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Setup-Antigravity/tests/skill-benchmark-baseline.json).
- **Review Parser CLI**: [.antigravity/scripts/parse-coderabbit-review.js](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Setup-Antigravity/.antigravity/scripts/parse-coderabbit-review.js).

### 3. Memory Substrate & CodeRabbit
- **ADR Vault**: [docs/adr/](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Setup-Antigravity/docs/adr/) (`ADR-0001`–`ADR-0009`).
- **Topology**: [.antigravity/graph.json](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Setup-Antigravity/.antigravity/graph.json) & [docs/architecture/](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Setup-Antigravity/docs/architecture/).
- **CLI Bridge**: [scripts/graphify-cli.js](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Setup-Antigravity/scripts/graphify-cli.js).
- **CodeRabbit**: [.coderabbit.yaml](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Setup-Antigravity/.coderabbit.yaml) & [.github/workflows/coderabbit.yml](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Setup-Antigravity/.github/workflows/coderabbit.yml).
