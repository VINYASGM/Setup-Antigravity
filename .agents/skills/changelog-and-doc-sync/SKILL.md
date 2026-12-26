---
name: changelog-and-doc-sync
description: >-
  Maintains CHANGELOG.md (Keep a Changelog 2.0.0, SemVer 2.0.0) and runs citation-backed doc-drift audits against live code and configs. Use for releases or syncing stale docs; not for authoring new guides/READMEs (documentation).
---

# Changelog Management & Documentation Synchronization

## 1. Purpose
Keep changelogs trustworthy for human upgraders and keep repository documentation continuously synchronized with the actual codebase through citation-backed claim verification rather than vague rereading.

## 2. Invocation Conditions
- Recording notable changes in `CHANGELOG.md` after feature/fix/security work or preparing a release cut.
- Auditing and repairing stale claims across `README.md`, `docs/`, API specs, or `.env.example` after code changes.

## 3. Inputs, Outputs & Prerequisites
- **Required Inputs:** Target diff/release range (or list of docs to audit); repository versioning scheme (default SemVer 2.0.0, or CalVer/repo convention); release version/date if cutting a release.
- **Expected Outputs:** Citation-backed Doc-Drift Audit Table (`Claim | Doc file:line | Code file:line | Verdict`), synchronized documentation edits, curated `CHANGELOG.md` updates, and link/lint check evidence.
- **Prerequisites:** Only when version source/doc locations are unknown, run `codebase-analysis`; use read-only `git diff`/`git log` for change scope. Load `GEMINI.md` and `../../references/documentation-and-adr-templates.md` (Sections 4–5).

## 4. Execution Procedure
### Track A — Citation-Backed Documentation Synchronization
1. **Run Mechanical Drift Checks First:** Execute link/anchor checks, Markdown lint, API spec diff (`oasdiff`), and runnable doc-example/command checks when available.
2. **Extract & Verify Every Concrete Claim:** Read target doc(s) and list every falsifiable claim (defaults, ports, CLI flags, env vars, endpoints, return shapes, config keys, prerequisites, file paths). For EACH claim, open the authoritative production source/config file—**never compare against a test fixture by mistake!**
3. **Produce Complete Citation Audit Table:** Record `Claim | Doc file:line | Authoritative Code file:line | Verdict (MATCHES / DIFFERS / UNVERIFIABLE)`. Reject uncited guesses.
4. **Fix at the True Source of Truth:** If the doc is stale and code is right -> update the doc cleanly. If the code contradicts an intentional contract/spec -> **do NOT silently rewrite the doc to excuse a code bug**; flag it as a defect (`debug`) and ask the user.

### Track B — Curated Changelog Management (Keep a Changelog 2.0.0 + SemVer 2.0.0)
1. **Inspect Notable User-Facing Delta:** Review actual diffs/commits since the last tag (read-only `git log <last-tag>..HEAD`). Group multi-commit work into clear, plain-English bullets describing **user/consumer impact**—never dump raw git commit logs.
2. **Classify Strictly into the 6 Standard Types:** `Added`, `Changed` (intentional behavior change), `Deprecated` (announce removal target version!), `Removed`, `Fixed` (previous behavior was a bug), `Security` (lead with CVE ID if assigned). Omit internal refactors/dependency bumps unless they have user-visible/security effects.
3. **Align Version Bump with SemVer 2.0.0:** Confirm `MAJOR` (breaking public change — MUST include migration instructions), `MINOR` (backward-compatible addition/deprecation), `PATCH` (backward-compatible fix), or `0.y.z` (initial dev). Update `## [Unreleased]` (or promote into `## [X.Y.Z] - YYYY-MM-DD` with compare link).
4. **Verify Consistency:** Confirm version numbers align across `CHANGELOG.md` and manifest (`package.json`, `pyproject.toml`, `Cargo.toml`) if cutting a release; run Markdown lint and link checks.

## 5. Decision-Making Rules
- **IF** a breaking change or removal is found without a prior deprecation notice -> flag loudly in the report and require explicit `BREAKING` + migration notes in the changelog.
- **IF** unsure whether a change is `Changed` vs. `Fixed` -> ask whether the previous behavior was a bug (`Fixed`) or intentional (`Changed`).
- **IF** a release tag or commit needs to be created -> delegate tagging/committing to `git-guardrails / parallel-dev-orchestrator` (`../../references/orchestration-routing.md`).

## 6. Safety Constraints & Failure Handling
- **Safety Constraints:** Enforce `GEMINI.md`. Every drift finding MUST include exact `file:line` citations for both doc and code. Never claim a doc is "fully in sync" without listing every claim category checked. Never fabricate release dates or CVE IDs.
- **Failure Handling:** Cap verification retries at 3. Mark claims referring to external systems or uninspected private services `UNVERIFIABLE`.

## 7. Validation & Completion Criteria
- **Validation Criteria:** Zero uncited drift findings; all `DIFFERS` items resolved (or escalated if code bugs); `CHANGELOG.md` uses valid ISO 8601 dates, strictly the 6 standard types, and SemVer-consistent bump guidance; doc lint/links pass.
- **Completion Criteria:** Human changelogs and technical docs accurately reflect live code with complete audit trail.

## 8. Reporting Format
Markdown report with the mandatory **Doc-Drift Citation Table** (`../../references/documentation-and-adr-templates.md` Section 5) and **Changelog & SemVer Alignment Summary**. Emit the JSON envelope from `../../references/structured-output-schemas.md` only for orchestrated multi-wave handoffs.

## 9. Related Skills & Non-Use Conditions
- **Related Skills:** Runs in final wave after `feature-dev`, `surgical-edits`, `simplify`, `dependency-audit-and-updates`, or `migration-and-deprecation`; delegates Git tags/commits to `git-guardrails / parallel-dev-orchestrator`.
- **Do NOT Use When:** Drafting a repository's first README/setup guide (`documentation`) or creating C4/ADRs (`documentation`).
