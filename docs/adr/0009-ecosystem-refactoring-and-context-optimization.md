# ADR-0009: Ecosystem Refactoring, Consolidation of `many/` Suite & Context-Budget Optimization

- **Status**: Accepted
- **Date**: 2026-12-26
- **Authors**: Antigravity Principal AI Systems Architect
- **Tags**: #architecture #skills #context-budget #governance

## Context & Problem Statement
The workspace had accumulated two uncoordinated skill systems:
1. 33 Antigravity-native skills (`19` core/engineering + `14` UI/UX) with overlapping architecture/review scopes, several instruction conflicts (`main` direct commits and `--force-with-lease` vs `branch-guard.js`, `python3` vs `python`, `docs/decisions/` vs `docs/adr/`, nonexistent skill/agent names), a 61.4 KB monolith (`parallel-dev-orchestrator/SKILL.md`), and stale `Desktop/start` / `Desktop/AI Hackathon` doc paths.
2. 45 flat, unindexed files in `.agents/skills/many/` (`code.yaml`, `code (2).md`–`code (45).md`) containing a second software engineering skills ecosystem (`software-engineering-orchestrator`, 30 specialized skills, 8 shared references, 6 routing/governance files) that broke `npm test` (77/79).

Always-on context suffered severe bloat: `knowledge-injector.js` fired on every model invocation (`ephemeralMessage` deprecated) duplicating `GEMINI.md` and `always_on` `.agents/rules/knowledge-substrate.md`, and 18/33 skill descriptions exceeded 300 chars (up to 777 chars).

## Decision Drivers
- Preserve 100% of existing capabilities and specialized knowledge without creating redundant skill sprawl.
- Eliminate always-on context overload and enforce progressive disclosure (`references/` 1-hop).
- Resolve every contradiction against `.antigravity/scripts/branch-guard.js`, `git-guardrails`, and `parallel-dev-orchestrator`.
- Maintain strict Antigravity compatibility (`skills/<name>/SKILL.md` one-level scan, official `hooks.json` schema).

## Considered Options
1. **Extract all 31 `many/` skills naively (64 skills total)** — Rejected: creates duplicate skills (`code-review` collision, `frontend-development` vs `frontend-ui`, `root-cause-analysis` vs `debug`, etc.) and inflates per-session skill metadata context.
2. **Delete `.agents/skills/many/` outright** — Rejected: discards 15 genuinely unique engineering capabilities (e.g., `backend-and-api-development`, `database-development`, `security-review`, `boundary-debugging`, `dependency-audit-and-updates`) and 8 valuable reference matrices.
3. **Consolidate & Refactor (49 skills + 17 shared references + progressive disclosure)** — Chosen.

## Decision Outcome
Chosen Option: **Option 3 (Consolidate & Refactor)**.

### Key Architectural Changes
1. **Always-on Context Deduplication**:
   - `GEMINI.md` serves as the single concise always-on workspace invariant & precedence sheet (distilling core rules from `many/code (3).md`).
   - `.agents/rules/knowledge-substrate.md` shifted from `always_on` → `model_decision` with corrected ADR-0001..0009 wikilinks.
   - `.antigravity/scripts/knowledge-injector.js` debounced to `invocationNum === 0` and upgraded from deprecated `ephemeralMessage` → `systemMessage`.
2. **Progressive Disclosure**:
   - `parallel-dev-orchestrator/SKILL.md` split from 769 lines (61.4 KB) into a lean `SKILL.md` + `references/architecture-and-isolation.md` + `references/integration-and-validation.md`.
   - `codebase-analysis` and `performance-debugging` carry 1-hop nested `references/` (`architecture-and-flow-discovery.md`, `scalability-and-optimization.md`).
   - 11 unique reference documents promoted to `.agents/references/` (total 17; WCAG Sec 3 deduplicated against existing `accessibility-checklist.md`).
3. **Skill Portfolio (49 Active Skills)**:
   - All 33 existing skills preserved; 6 direct overlaps enriched with unique `many/` content (`code-review`, `debug`, `testing-strategy`, `documentation`, `frontend-ui`, `accessibility-audit`); partial overlaps enriched in `feature-dev`, `tech-debt`, `deploy-checklist`, `simplify`, `surgical-edits`.
   - 16 genuinely unique skills promoted (`software-engineering-orchestrator`, `codebase-analysis`, `backend-and-api-development`, `database-development`, `error-handling-and-concurrency`, `build-and-dependency-debugging`, `boundary-debugging`, `performance-debugging`, `security-review`, `reference-verified-cleanup`, `configuration-and-environment`, `regression-and-failure-triage`, `coverage-and-validation`, `changelog-and-doc-sync`, `dependency-audit-and-updates`, `migration-and-deprecation`).
   - Every skill description tightened to <= 270 chars.
   - `.agents/skills/many/` removed after verifying 45/45 files were mapped and preserved.
4. **Conflict & Script Fixes**:
   - Partially supersedes ADR-0005's "only `SKILL.md`" rule: allows 1-hop `references/` subdirectories for progressive disclosure (generalizing ADR-0008). Reconciles ADR-0005 date (`2026-09-12` baseline, updated `2026-12-25`).
   - Aligned `system-design-architect`, `parallel-dev-orchestrator`, `architecture-governance.md`, and `git-guardrails` on branch safety (Wave 0 via `contracts/<ver>` branch + PR, no `--force-with-lease`, concurrency cap 2–4, RFC 9457, `python` on Windows / `python3` POSIX, `docs/adr/`, real skill/agent names).
   - Hardened `branch-guard.js` (quote-aware `tokenizeArgs`), `lint-enforcer.js` (quote-aware `git commit` check), and `open-pr-on-goal.js` (`@coderabbitai review`, unchecked verification checklist, dynamic `main`/`master` base branch detection).

### Positive Consequences
- Zero lost capability; 100% of all 45 `many/` files accounted for and integrated.
- Large drop in always-on rule tokens, per-invocation hook noise (eliminated for `invocationNum > 0`), skill description metadata, and `parallel-dev-orchestrator` activation cost (~75% smaller `SKILL.md`).
- Zero unresolved instruction contradictions between skills, rules, ADRs, and runtime hooks.

### Negative Consequences / Tradeoffs
- Skill registry grows from 33 → 49 skills (mitigated by concise <= 270-char descriptions keeping total metadata smaller than the prior 33-skill suite).

## Invariants & Compliance Rules
- All skills in `.agents/skills/` remain one level deep, pass YAML frontmatter checks, match folder name, and keep descriptions <= 280 chars.
- No `SKILL.md` may instruct direct commits/pushes to protected branches or `--force-with-lease` while `branch-guard.js` is active.
- `knowledge-injector.js` must stay debounced on `invocationNum === 0` and emit `systemMessage` (not `ephemeralMessage`).
- Accepted ADRs remain immutable; update `docs/adr/README.md` with Obsidian wikilink syntax (`[[NNNN-slug|ADR-NNNN]]`).
