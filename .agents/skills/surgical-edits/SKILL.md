---
name: surgical-edits
description: >-
  Zero-collateral-damage editing and safe repository placement (match style, preserve comments, clean only own orphans, avoid barrel/cycle traps). Use when modifying existing codebases; use reference-verified-cleanup for repo-wide dead-code deletion.
---

# Surgical Edits & File Placement Discipline

Operationalizes **Rule 3: Surgical Changes**. Touches only what must change, leaving adjacent code, comments, and formatting undisturbed. For file-deletion verification and import/barrel hygiene rules, see [safe-file-ops-and-cleanup.md](../../references/safe-file-ops-and-cleanup.md).

## The Iron Law
> **Touch only what you must. Clean up only your own mess. Every changed line must trace directly to the user's request.**

## Editing & Placement Rules
1. **Zero Adjacent Collateral Damage:** Never reformat untouched code, normalize whitespace, or refactor working modules unrelated to the task. Match existing naming, indentation, quotes, and line endings.
2. **Comment & Documentation Integrity:** Preserve existing comments, docstrings, and license headers. Update *only* comments invalidated by your edit.
3. **Orphaned Code Cleanup:** Remove imports, locals, or private helpers made unused **by your change**. Never silently delete pre-existing dead code elsewhere — report it (or use `reference-verified-cleanup` if requested).
4. **Idiomatic Placement & Import Hygiene:** Place new files/assets beside matching feature/module conventions. Avoid expanding catch-all `index.*` barrel files that hide circular dependencies or bloat tree-shaking; verify no new dependency cycles against `.antigravity/graph.json`.
5. **Traceability Verification:** Inspect `git diff` (or `git diff --staged`) before committing via `git-guardrails`: confirm every added/removed line traces directly to the prompt. Run `npm test` (or stack test command) to confirm zero regressions.

## Output & Non-Use Conditions
- **Output:** Exact list of modified/added files, confirmation that unrelated dirty files (`git status --short`) were untouched, and diff/test verification status.
- **Do NOT Use When:** Performing authorized repo-wide dead-file/export removal (`reference-verified-cleanup`) or restructuring multiple parallel modules (`parallel-dev-orchestrator`).
