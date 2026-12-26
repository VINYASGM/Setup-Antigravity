---
name: reference-verified-cleanup
description: >-
  Finds and safely removes duplicate, dead, or unreachable files, exports, assets, and unused deps with tool + dynamic-reference verification. Use for cleanup audits; not for speculative refactors.
---

# Duplicate Detection & Reference-Verified Repository Cleanup

## 1. Purpose
Eliminate genuine dead files, unused exports, redundant assets, and zombie dependencies safely—guaranteeing zero false-positive deletions of dynamically loaded, framework-wired, or externally consumed code.

## 2. Invocation Conditions
- Auditing a repository for dead code, orphaned files, duplicate/redundant files, or unused dependencies.
- Cleaning up legacy artifacts after a feature removal or migration.

## 3. Inputs, Outputs & Prerequisites
- **Required Inputs:** Target scope (directory, package, or whole repo); mode (`audit-only` default vs. `execute-cleanup` with explicit user approval for destructive deletions).
- **Expected Outputs:** Reference-Verified Cleanup Ledger (`Candidate | Detection Evidence | 6-Layer Verification Status | Risk | Disposition: SAFE_DELETE / KEEP_FALSE_POSITIVE / NEEDS_HUMAN_APPROVAL`), executed deletions (only when approved & safe), and clean build/test verification.
- **Prerequisites:** Only when entry points/framework conventions are unknown, run `codebase-analysis` (`../codebase-analysis/references/architecture-and-flow-discovery.md`); check `git status --short`. Load `GEMINI.md` and `../../references/safe-file-ops-and-cleanup.md`.

## 4. Execution Procedure
1. **Run Automated Whole-Project Graph Scan (Audit-Only First):**
   - Execute the stack's graph-level dead-code detector (`../../references/safe-file-ops-and-cleanup.md` Section 2): `npx knip` (JS/TS — NEVER pass `--allow-remove-files` blindly), `vulture src/ --min-confidence 80` + `deptry` (Python), `deadcode ./...` + `staticcheck` (Go), `cargo clippy` + `cargo machete` (Rust), PHPStan dead-code-detector, or IDE/compiler analyzers.
   - Detect exact/near-duplicate files via content hashing (`sha256sum`) and `jscpd`.
2. **Execute Mandatory 6-Layer Reference Verification on EVERY Candidate:** Before marking ANY file, export, or dependency `SAFE_DELETE`, inspect and record results for all 6 layers (`../../references/safe-file-ops-and-cleanup.md` Section 1):
   1. Static imports/re-exports across all workspaces and test suites.
   2. Dynamic/reflective usage (`import(var)`, `require()`, `getattr()`, `importlib`, string class/route names, template globals).
   3. Framework conventions (file-based routes, Pydantic fields, Django/Rails/Spring hooks, pytest fixtures, ORM migrations).
   4. Build/package manifests (`package.json` `exports`/`bin`/`files`/`scripts`, `tsconfig`, `pyproject.toml`, `Dockerfile`, `Makefile`).
   5. CI/CD, infra, and automation scripts (`.github/workflows/`, `scripts/`, Terraform/Helm).
   6. External public API or static URL consumers (published libraries, webhooks, `public/` URLs, docs links).
3. **Classify Every Candidate Honestly:**
   - `KEEP_FALSE_POSITIVE`: Live via dynamic/framework/external reference (document why and suggest whitelisting in `knip.json`/vulture whitelist).
   - `NEEDS_HUMAN_APPROVAL`: Ambiguous external usage, published package export, migration/backup artifact, or high-blast-radius deletion.
   - `SAFE_DELETE`: Zero references across all 6 layers, with deterministic proof.
4. **Apply Approved Deletions Incrementally:** In `execute-cleanup` mode, start with lowest-risk categories first: (a) verified unused dependencies, (b) verified unused internal exports, (c) verified unreachable files/duplicates. Never batch-delete ambiguous items.
5. **Run Clean-Room Full Verification:** Clear build caches where feasible, execute strict install + full production build + typecheck + lint + unit/integration/E2E tests to prove zero hidden runtime breakage.

## 5. Decision-Making Rules
- **IF** any candidate might be invoked via reflection, config string, external HTTP/CLI caller, or public library contract -> classify `NEEDS_HUMAN_APPROVAL`; **never delete on suspicion**.
- **IF** the user asked for cleanup without explicitly authorizing file deletions -> default to `audit-only` ledger first and wait for confirmation before deleting files.
- **IF** an analyzer exits with config errors or lacks a framework plugin -> fall back to explicit ripgrep + manual entry-point tracing and lower confidence explicitly.

## 6. Safety Constraints & Failure Handling
- **Safety Constraints:** Enforce `GEMINI.md` (especially Rule 5: never silently remove functionality). Never delete database migrations, lockfiles, license files, or `.env*` files. Delegate Git cleanup/commits via `../../references/orchestration-routing.md`.
- **Failure Handling:** If a deletion breaks builds or tests, restore the deleted file immediately, reclassify it `KEEP_FALSE_POSITIVE` with the newly discovered caller, and stop after 3 failed adjustments.

## 7. Validation & Completion Criteria
- **Validation Criteria:** Every deleted item has a documented 6-layer zero-reference proof; clean build, typecheck, linter, and full test suite pass after cleanup.
- **Completion Criteria:** Repository clutter removed safely with zero broken runtime paths and false-positive rules documented to prevent future noise.

## 8. Reporting Format
Markdown report with **6-Layer Cleanup Verification Ledger** (`Artifact | Tool Signal | 6-Layer Check Result | Disposition | Justification`). Emit the JSON envelope from `../../references/structured-output-schemas.md` only for orchestrated multi-wave handoffs.

## 9. Related Skills & Non-Use Conditions
- **Related Skills:** Follows `codebase-analysis` (`../codebase-analysis/references/architecture-and-flow-discovery.md`) when layout is unknown; pairs with `dependency-audit-and-updates` and `surgical-edits`.
- **Do NOT Use When:** Reorganizing live files (`surgical-edits`) or refactoring active logic (`simplify`).
