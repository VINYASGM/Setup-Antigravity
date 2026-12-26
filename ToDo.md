# ToDo / Roadmap: Workspace Safety Guardrails, Memory Substrate & Behavioral Skills

## Phase 1: Planning & Documentation [COMPLETED]
- [x] Create Product Requirements Document (`PRD.md`)
- [x] Create Technical Requirements Document (`TRD.md`)
- [x] Create System Architecture Document (`Architecture.md`)
- [x] Create Roadmap / ToDo list (`ToDo.md`)
- [x] Initialize Project State (`State.md`)
- [x] Document Context & Runtime Metadata (`context.md`)

## Phase 2: Configuration & Directory Setup [COMPLETED]
- [x] Create `.antigravity/` directory and `.antigravity/scripts/` directory
- [x] Create `.antigravity/hooks.json` specifying `lint-enforcer`, `branch-guard`, and `shell-sandbox`
- [x] Establish fallback / compatibility mirror in `.agents/hooks.json`

## Phase 3: Hook Handlers Implementation [COMPLETED]
- [x] Implement `.antigravity/scripts/branch-guard.js`
- [x] Implement `.antigravity/scripts/shell-sandbox.js`
- [x] Implement `.antigravity/scripts/lint-enforcer.js`

## Phase 4: Verification & Automated Testing [COMPLETED]
- [x] Execute automated mock input tests for all hooks (`tests/test-hooks.js`)
- [x] 19 / 19 unit tests passing

## Phase 5: Memory Substrate: Graphify + Obsidian [COMPLETED]
- [x] Initialize `docs/adr/` directory with Obsidian vault configuration (`.obsidian/app.json`)
- [x] Create ADR Index (`docs/adr/README.md`) and standard template
- [x] Record `ADR-0001: Establish Memory Substrate with Graphify + Obsidian`
- [x] Record `ADR-0002: Antigravity Lifecycle Safety & Quality Guardrails`
- [x] Record `ADR-0003: Architecture Decision Records Standards & Invariants`
- [x] Implement `scripts/graphify-cli.js` bridge and register `package.json` bin
- [x] Execute `npx graphify --output .antigravity/graph.json --obsidian docs/architecture`
- [x] Verify `.antigravity/graph.json` contains AST nodes and edges
- [x] Verify `docs/architecture/` contains Obsidian markdown notes and `graph.canvas`

## Phase 6: Antigravity Knowledge Injection & Anti-Hallucination Planning [COMPLETED]
- [x] Create `.antigravity/settings.json` mounting `docs/` and `.antigravity/graph.json`
- [x] Create `.agents/settings.json` mirror for standard discovery
- [x] Implement `.agents/rules/knowledge-substrate.md` and root `GEMINI.md`
- [x] Implement `.antigravity/scripts/knowledge-injector.js` PreInvocation hook
- [x] Register `knowledge-injector` in `.antigravity/hooks.json` and `.agents/hooks.json`
- [x] Mount Knowledge Item in `<appDataDir>\knowledge\start-codebase-topology\metadata.json`
- [x] Record `ADR-0004: Antigravity Knowledge Injection & Anti-Hallucination Policy`

## Phase 7: Comprehensive Behavioral Skills Suite [COMPLETED]
- [x] Install `.agents/skills/to-prd/SKILL.md` (Requirements -> `prd.json`)
- [x] Install `.agents/skills/design-an-interface/SKILL.md` (Contract-first interfaces)
- [x] Install `.agents/skills/tdd/SKILL.md` (Red-Green-Refactor enforcement)
- [x] Install `.agents/skills/git-guardrails/SKILL.md` (Conventional Commits & Ephemeral Branches)
- [x] Install `.agents/skills/think-first/SKILL.md` (Rule 1: Think Before Coding)
- [x] Install `.agents/skills/simplify/SKILL.md` (Rule 2: Simplicity First & De-bloating)
- [x] Install `.agents/skills/surgical-edits/SKILL.md` (Rule 3: Surgical Changes & Zero Collateral Damage)
- [x] Install `.agents/skills/goal-driven-dev/SKILL.md` (Rule 4 — later intentionally removed in Phase 11)
- [x] Record `ADR-0005: Comprehensive Behavioral Skills Suite` in `docs/adr/`

## Phase 8: CodeRabbit Integration & Automated Review Gates [COMPLETED]
- [x] Initialize Git repository baseline on `main` branch with `.gitignore`
- [x] Author `.coderabbit.yaml` auditing for cyclomatic complexity (> 10), security, and logic bugs
- [x] Create `.github/workflows/coderabbit.yml` GitHub Actions automated audit workflow
- [x] Implement `.antigravity/scripts/open-pr-on-goal.js` auto-PR creator on `Stop` event
- [x] Implement `.antigravity/scripts/parse-coderabbit-review.js` review-to-`prd.json` parser
- [x] Install `.agents/skills/coderabbit-remediate/SKILL.md` autonomous remediation runbook
- [x] Register `goal-pr-creator` in `hooks.json` and configure `reviewGate` in `settings.json`
- [x] Record `ADR-0006: CodeRabbit Review Gates, Automated PR Dispatch & Autonomous Remediation Pass`
- [x] Expand automated test suite to 28 / 28 passing tests
- [x] Refresh codebase topology via Graphify (144 AST nodes, 165 edges, 13 communities)
- [x] Update all governance documents (`PRD.md`, `TRD.md`, `Architecture.md`, `State.md`, `context.md`, `walkthrough.md`)

## Phase 9: Security, Logic & Complexity Remediation [COMPLETED]
- [x] Harden `branch-guard.js` against global git flags (`-C`, `--no-pager`), force refspecs (`+main`), and quoted command splitting, and reduce cyclomatic complexity <= 10
- [x] Harden `shell-sandbox.js` against ReDoS backtracking, attached/split deletion flags (`rmdir /s/q`, `rm -f -r /`), PowerShell `irm | iex`, and arbitrary `\temp\` path spoofing
- [x] Eliminate shell command injection in `lint-enforcer.js` (`execFileSync`), prune deleted tracked files, and add `write_file`/`edit_file` support in `hooks.json`
- [x] Fix `open-pr-on-goal.js` stdout JSON corruption (`console.error` on stderr), replace `execSync` interpolation with `execFileSync`, and enforce full protected-branch checks
- [x] Fix `parse-coderabbit-review.js` shell injection (`execFileSync`), `REMEDIATION-XXX` ID collisions, `reviews` array parsing, and `[WARNING]`/`[SUGGESTION]` severity preservation
- [x] Fix `scripts/graphify-cli.js` `--out <cwd>` extraction target and flag validation
- [x] Expand test suite (`tests/test-hooks.js`) to 43 / 43 passing and refresh `.antigravity/graph.json` & `docs/architecture/`

## Phase 10: Sensitive & Unwanted File Exclusion Guardrails [COMPLETED]
- [x] Expand `.gitignore` to exclude `.env`/secrets, keys, local caches, scratch tests (`tests/temp/`, `tests/test-prd.json`, `*.local.test.*`), `prd.json`, temp artifacts, and Obsidian workspace state
- [x] Update `branch-guard.js` and `open-pr-on-goal.js` to block staging (`git add`/`git add -f`), committing, and pushing sensitive or ignored files (with `git rm --cached` guidance)
- [x] Update `.agents/skills/git-guardrails/SKILL.md` with sensitive-file and no-force-staging rules
- [x] Expand automated test suite to 52 / 52 passing (including Linux/POSIX vs Windows path isolation) and refresh Graphify topology (174 nodes, 237 edges, 13 communities)

## Phase 11: Skills Audit, Refactor & Plugin Cleanup [COMPLETED]
- [x] Remove redundant Claude Code plugin directories (`serena/`, `pr-review-toolkit/`) and `feature-dev/` plugin boilerplate (`.plugin/`, `agents/`, `commands/`, `LICENSE`, `README.md`)
- [x] Keep `goal-driven-dev` removed and sync `ADR-0005`, `.agents/skills.json`, and `tests/test-hooks.js`
- [x] Refactor added skills (`architecture`, `system-design`, `code-review`, `debug`, `deploy-checklist`, `documentation`, `testing-strategy`, `feature-dev`) to Antigravity-native `SKILL.md` format without dead `CONNECTORS.md`/`~~`/`$ARGUMENTS`/`CLAUDE.md` placeholders
- [x] Distill `pr-review-toolkit` lenses (confidence >= 80, silent failures, comment accuracy, test-gap 1-10, type-design 1-10) into `code-review/SKILL.md`
- [x] Add automated skills structure, hygiene, registry sync, and consolidated-content tests in `tests/test-hooks.js` (59 / 59 passing)

## Phase 12: UI/UX Engineering Toolkit Integration [COMPLETED]
- [x] Add root `AGENTS.md` (17 UI/UX standards), `.agents/rules/ui-craft-standards.md` (`glob`), and `.agents/rules/design-decisions-protocol.md` (`model_decision`)
- [x] Add 6 on-demand reference checklists in `.agents/references/` and 2 custom subagents in `.agents/agents/` (`ui-auditor.md`, `design-token-architect.md`)
- [x] Add 14 UI/UX `SKILL.md` skills in `.agents/skills/` (31 total) and sync `.agents/skills.json`
- [x] Port `ui-lint-hook.sh` to cross-platform Node.js `scripts/ui-lint-hook.js` and add disabled-by-default `mcp_config.json.example`
- [x] Record `ADR-0007` in `docs/adr/`, expand `tests/test-hooks.js` (71 / 71 passing), and refresh Graphify topology (184 nodes, 250 edges, 14 communities)

## Phase 13: Parallel Development Orchestrator Skill [COMPLETED]
- [x] Add `.agents/skills/parallel-dev-orchestrator/SKILL.md` (with `CLAUDE.md` replaced by `GEMINI.md` and paste-corrupted shell pipes repaired)
- [x] Register `parallel-dev-orchestrator` in `.agents/skills.json` (32 total skills)
- [x] Update `tests/test-hooks.js` skill inventory and hygiene assertions (18 core/eng + 14 UI/UX)

## Phase 14: System Design Architect 24-File Skill Bundle [COMPLETED]
- [x] Install full 24-file bundle at `.agents/skills/system-design-architect/` (`SKILL.md`, `scripts/validate_architecture.py`, 11 `references/`, 8 `templates/`, 3 `examples/`)
- [x] Add `.agents/agents/principal-architect.md` (omitting hardcoded `tools:` allowlist per ADR-0007) and `.agents/rules/architecture-governance.md` (`trigger: model_decision`)
- [x] Fix `templates/database-design.md` Mermaid `erDiagram` line-break artifact and normalize `SKILL.md` frontmatter `description` to single-line YAML
- [x] Register `system-design-architect` in `.agents/skills.json` (33 total skills) and record `ADR-0008` in `docs/adr/`
- [x] Update `tests/test-hooks.js` (allow structured bundle for `system-design-architect`, run Python validator assertions) and governance docs

## Phase 15: Ecosystem Refactoring, Consolidation of `many/` & Context Optimization [COMPLETED]
- [x] Audit all 33 existing skills, 45 `.agents/skills/many/` files, ADRs (0001–0008), rules, references, hooks, and scripts
- [x] Deduplicate always-on context: consolidate `GEMINI.md`, shift `knowledge-substrate.md` to `model_decision`, debounce `knowledge-injector.js` (`invocationNum === 0` + `systemMessage`)
- [x] Harden `branch-guard.js` (quote-aware `tokenizeArgs`), `lint-enforcer.js` (quote-aware `git commit` check), and `open-pr-on-goal.js` (`@coderabbitai review`, unchecked checklist, dynamic `main`/`master` base branch)
- [x] Promote 11 shared references into `.agents/references/` (17 total, deduplicating WCAG Sec 3) and 16 unique skills + 2 nested refs from `many/` (49 total active skills)
- [x] Split `parallel-dev-orchestrator/SKILL.md` (769 lines / 61.4 KB) into `SKILL.md` + 2 `references/` files and resolve all branch/force-push/RFC-9457/concurrency conflicts
- [x] Merge unique content from 6 direct overlaps + 5 partial overlaps into existing skills, fix `system-design-architect` refs/paths/`python`/Wave-0 branch rule, tighten all skill descriptions (`<= 280` chars), remove `.agents/skills/many/` (45/45 files preserved)
- [x] Record `ADR-0009`, fix `ADR-0001` broken wikilink, fix `package.json`/`settings.json` project name and stale doc paths, update `tests/test-hooks.js`, verify 100% passing, and refresh Graphify topology

## Phase 16: Skill-Routing Refinement & Two-Layer Evaluation Gates [COMPLETED]
- [x] Tighten high-value trigger terms within `<= 280` chars: `tdd` (unit/regression tests), `security-review` (authentication, authorization, JWT/sessions + negative boundary), `migration-and-deprecation` (column renames/rollouts + negative boundary)
- [x] Convert all 10 unconditional `codebase-analysis` prerequisites to explicitly conditional (`only when ... unknown`)
- [x] Restrict `structured-output-schemas.md` JSON envelope to orchestrated multi-wave handoffs (updating 10 skill `Reporting Format` lines to default to concise Markdown)
- [x] Fix 6 ambiguous bare `references/architecture-and-flow-discovery.md` paths -> `../codebase-analysis/references/architecture-and-flow-discovery.md` and remove 2 stale `development/*` placeholders
- [x] Add Layer A static audit (`scripts/audit-skills.js`, `npm run audit:skills`, wired into `npm test`) validating frontmatter, desc length, broken/ambiguous refs, duplicate names, routing tokens, negative-boundary ratchet (`<= 13`), conditional prerequisites, and stale paths
- [x] Add Layer B blind behavioral benchmark (`tests/skill-benchmark.json`, 20 tasks, `defaultRepeats: 3`, 3-tier `necessary`/`optional`/`unnecessary` rubric) + `scripts/score-skill-benchmark.js` (`npm run eval:skills`) + `tests/skill-benchmark-baseline.json` (`N=4` pilot)
- [x] Inspect global `diagnose` dependencies across sibling Desktop projects (`Customer Knowledge Graph for B2B Sales`, `my first real project`, `Pragathi Fertiliser`, `start` — zero direct refs to global `diagnose`, **but none have a local `debug` skill**, so global `diagnose` retained pending replacement/archival confirmation)
- [x] Verify `npm test` **93 / 93 passed**, `npm run eval:skills` pilot scorecard, refresh Graphify (`233` nodes, `342` edges, `15` communities), and sync governance docs
