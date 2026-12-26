---
name: dependency-audit-and-updates
description: >-
  Audits direct/transitive dependencies (OSV/CVE reachability, licenses, Scorecard, slopsquatting, SBOM) and executes lockfile-verified upgrades with cooldown gates. Use for dependency updates or supply-chain audits; not for ERESOLVE build fixes (build-and-dependency-debugging).
---

# Dependency Auditing, Safe Updates & Compatibility Assessment

## 1. Purpose
Keep third-party dependencies secure, compatible, and auditable against modern supply-chain threats (OWASP A03:2025, slopsquatting, install-script worms, silent transitive drift) without blindly bumping everything at once.

## 2. Invocation Conditions
- Auditing CVEs, licenses, unmaintained packages, or supply-chain hygiene (`SBOM`, cooldowns, lockfiles).
- Planning or executing routine/security dependency updates and assessing cross-package/runtime version compatibility.

## 3. Inputs, Outputs & Prerequisites
- **Required Inputs:** Repository root; goal (`audit-only`, `security-patch`, `routine-update`, `compatibility-check`, or `supply-chain-hardening`); target runtime/OS constraints.
- **Expected Outputs:** Prioritized Dependency Risk & Compatibility Report (CVEs + reachability, outdated/archived packages, license flags, cooldown/script config status), executed lockfile-verified updates (when authorized), and full build/test verification.
- **Prerequisites:** Only when manifests/lockfiles/runtime pins are unknown, run `codebase-analysis`; check `git status --short`. Load `GEMINI.md`, `../../references/stack-detection-matrix.md`, and `../../references/debugging-and-profiling-matrix.md` (Section 2).

## 4. Execution Procedure
1. **Inventory Exact Resolved Graph & SBOM:** Inspect manifests and lockfiles (`npm ls`, `pnpm list`, `uv tree`, `go list -m all`, `cargo tree`, `mvn dependency:tree`, `./gradlew dependencies`). Generate/check CycloneDX or SPDX SBOM where tooling exists.
2. **Audit Vulnerabilities with Reachability & Supply-Chain Posture:**
   - Run ecosystem scanners: `osv-scanner --recursive .`, `govulncheck ./...` (call-graph reachability), `cargo audit`/`cargo deny`, `npm/pnpm audit`, `pip-audit`. Distinguish **reachable/exploitable** CVEs from unreachable transitive dev-only alerts.
   - Check package health & licenses: flag archived/abandoned packages, incompatible copyleft/unknown licenses, and OpenSSF Scorecard posture for critical new dependencies.
   - **Anti-Slopsquatting & Lifecycle-Script Gate:** Before introducing ANY new package, verify exact registry existence, release age, download/maintainer history, and license. Audit install lifecycle scripts (`npm` `ignore-scripts=true`, `pnpm` `onlyBuiltDependencies`) and verify **dependency cooldown configuration**—watching tool unit differences carefully:
     - `npm` (>=11.10): `min-release-age` in **days** (`.npmrc`)
     - `pnpm` (>=10.16/11): `minimumReleaseAge` in **minutes** (`pnpm-workspace.yaml`; note `1440` = 1 day; explicit setting enables strict mode)
     - `Bun` (>=1.3): `minimumReleaseAge` in **seconds** (`bunfig.toml`)
     - `Yarn` (>=4.10): `npmMinimalAgeGate` duration (`3d`/`1w` in `.yarnrc.yml`)
     - `Dependabot` (`cooldown` in days) / `Renovate` (`minimumReleaseAge` — verify security updates bypass cooldown and emergency exclusions carry expiry dates!).
3. **Assess Version Compatibility Before Updating:** Check runtime constraints (`engines`, `requires-python`, MSRV, JVM version), peer dependencies, changelogs/release notes, and binary/source breaking changes (e.g., `japicmp` for JVM, `oasdiff`/`buf` for schema libs).
4. **Execute Updates in Small, Isolated Batches (Never Big-Bang):**
   - Separate **security patches** (bypass cooldown via documented temporary exclusion if urgent CVE fix is younger than window) -> **patch/minor updates** -> **major updates** (hand major framework leaps to `migration-and-deprecation`).
   - Update via native package manager (never hand-edit lockfiles); **audit the lockfile diff** for surprise transitive downgrades, extra hosts/registries, or unexpected packages.
5. **Verify Clean Rebuild & Tests:** Run strict frozen install + clean build + typecheck + lint + unit/integration test suite (`../../references/verification-commands.md`).

## 5. Decision-Making Rules
- **IF** an upgrade requires major API rewrites across >10 files or a framework version leap -> stop here and hand off to `migration-and-deprecation`.
- **IF** older local package-manager versions silently ignore cooldown keys (e.g., npm <11.10, pip <26.0, pnpm <12) -> verify exact CLI version first (`<tool> --version`) and warn explicitly if the cooldown is inactive.
- **IF** an urgent CVE patch is blocked by an install-layer cooldown -> document an explicit, time-boxed exclusion entry (owner, advisory ID, expiry date) so it is removed once the release ages past the window.

## 6. Safety Constraints & Failure Handling
- **Safety Constraints:** Enforce `GEMINI.md`. NEVER install unverified LLM-suggested package names. NEVER blindly run `npm audit fix --force` (triggers breaking major bumps). Never suppress CVE alerts without documented reachability/VEX justification. Delegate Git branch/commits/PRs via `../../references/orchestration-routing.md`.
- **Failure Handling:** Cap update/conflict repair loops at 3 attempts; if a transitive conflict blocks an update, invoke `build-and-dependency-debugging` or isolate/revert the offending bump cleanly.

## 7. Validation & Completion Criteria
- **Validation Criteria:** Frozen/locked install succeeds; lockfile diff audited; scanner re-run confirms targeted CVEs cleared; clean build and full test suite pass.
- **Completion Criteria:** Dependencies are audited with reachability/compatibility clarity, updated safely in small batches, and supply-chain hardening gaps explicitly reported.

## 8. Reporting Format
Markdown report with **Dependency Audit & Update Matrix** (`Package | Current -> Target | Reason (CVE/Compat/Routine) | Reachable? | Breaking Risk | Lockfile & Test Status`). Emit the JSON envelope from `../../references/structured-output-schemas.md` only for orchestrated multi-wave handoffs.

## 9. Related Skills & Non-Use Conditions
- **Related Skills:** Composes with `build-and-dependency-debugging`, `migration-and-deprecation`, `security-review`, and `reference-verified-cleanup`.
- **Do NOT Use When:** Resolving Git lockfile merge conflicts (`git-guardrails / parallel-dev-orchestrator`) or executing multi-stage framework migrations (`migration-and-deprecation`).
