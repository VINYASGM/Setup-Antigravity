---
name: feature-dev
description: >-
  Guided 7-phase feature development workflow (discovery, graph exploration, clarifying questions, design, TDD implementation, review, sync). Use for non-trivial multi-file features; use ui-new-product for greenfield UI apps or debug for bug fixes.
---

# Feature Development Workflow

Systematic 7-phase workflow for building non-trivial features cleanly inside Antigravity. Composes existing workspace skills rather than duplicating them.

## When NOT to Use
- Single-line bug fixes or urgent hotfixes → `debug` + `surgical-edits`.
- Greenfield UI/UX web apps → `ui-new-product`.
- Multi-domain orchestration spanning DB/security/migrations/docs → `software-engineering-orchestrator`.
- Multi-branch parallel contributor work → `parallel-dev-orchestrator`.

## 7-Phase Workflow
1. **Discovery:** Summarize problem, expected behavior, constraints, and non-goals. Use `to-prd` if the request needs an atomic `prd.json` task list (never commit `prd.json`).
2. **Codebase Exploration:** Query `.antigravity/graph.json` first for ground-truth modules, callers, callees, and clusters (or run `codebase-analysis` for unfamiliar repos). Trace entry points → call chains → state/side effects → error handling (cite `file:line`). List 5–10 essential files. *(Use 2–3 parallel read-only `research` subagents for large codebases.)*
3. **Clarifying Questions:** Apply `think-first` — surface ambiguities, edge cases, backward compatibility, and scope boundaries. Wait for user answers before locking design.
4. **Architecture Design:** Apply `system-design` (or `system-design-architect` for multi-module/Type 1 decisions) and `architecture` for ADRs in `docs/adr/`. Compare concise options with trade-offs. Define deep, clean public contracts first with `design-an-interface` (and `backend-and-api-development` / `database-development` / `frontend-ui` as applicable).
5. **Implementation:** After plan approval, work on a feature branch (`git-guardrails`), following `tdd` (Red → Green → Refactor) and `surgical-edits`. Preserve existing contracts and match repo conventions.
6. **Quality Review & Simplification:** Run `code-review` across the diff (Confidence >= 80% filter) and `simplify` to strip speculative bloat. Add `security-review` if auth/input/external boundaries changed.
7. **Summary & Sync:** Run `npm test` (or stack verification commands), refresh `.antigravity/graph.json` if code changed (`npm run graphify -- --output .antigravity/graph.json --obsidian docs/architecture`), and update governance docs (`PRD.md`, `TRD.md`, `Architecture.md`, `ToDo.md`, `State.md`, `context.md`).

## Output & Verification
- Report changed files, key decisions/ADRs, exact test commands + exit codes, graph refresh status, and remaining risks/follow-ups.
