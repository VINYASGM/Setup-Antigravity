---
name: sec-devsecops-and-supply-chain
description: >-
  Audits CI/CD pipelines (CICD-SEC-1 to 10), GitHub Actions (SHA pinning, lockfiles, zizmor), SLSA v1.2, CycloneDX 1.7/SPDX 3.0.1 SBOM/VEX, secret scans, and slopsquatting. Use for pipeline/supply-chain gates; not for routine upgrades (dependency-audit-and-updates).
---

# DevSecOps & Software Supply Chain Auditor (`sec-devsecops-and-supply-chain`)

## Purpose
Secure the software factory from dependency resolution through CI/CD pipelines, artifact provenance, and automated security quality gates—eliminating supply-chain compromises and slopsquatting.

## Scope & Invocation Conditions
- **Invoke when:** Auditing `.github/workflows/*`, `.gitlab-ci.yml`, Jenkinsfiles, lockfiles, build scripts, Renovate/Dependabot configs, designing SBOM/SLSA/Sigstore pipelines, investigating suspected slopsquatting/typosquatting, or scanning git history for leaked secrets.
- **Non-Use Conditions / Do NOT Use When:** Performing routine non-security dependency upgrades (`dependency-audit-and-updates`), enforcing standard git branch commits (`git-guardrails`), or auditing application business logic (`sec-code-and-appsec-auditor`).

## Required Inputs & Expected Outputs
- **Required Inputs:** SCM & CI/CD workflow files, lockfiles, build scripts, update-bot configs, and optional SBOM/SCA/Scorecard exports.
- **Expected Outputs:** Canonical 13-field findings (`../../references/sec-finding-schema-and-scoring.md`) mapped to `CICD-SEC-1`–`10`, `A03:2025`, and NIST SP 800-218; CI/CD Identity & Blast-Radius Map; hardened workflow patches and calibrated PR gates.

## Execution Workflow
1. **Pipeline & Supply-Chain Inventory:** Enumerate CI workflows, composite actions, runners, lockfiles, registries, and OIDC cloud deploy targets.
2. **Static CI Workflow Audit (`CICD-SEC-1`–`10`):** Run `zizmor` (if installed) and inspect triggers (`pull_request_target`, `workflow_run` fork checkouts), `permissions: {}` least privilege, `${{ ... }}` script injection in `run:`, full 40-char SHA pinning + `.github/workflows/actions.lock`, impostor-commit checks, and AI-agent workflows with write tokens.
3. **Dependency, Slopsquatting & Secret Audit (`CICD-SEC-3`, `CICD-SEC-6`):** Run passive SCA (`trivy fs`) and full-history secret scan (`gitleaks detect`). Enforce frozen lockfiles, `--ignore-scripts`, 7–14 day release-age cooldowns, dependency-confusion scoping, and verify AI-suggested packages against registry provenance (age, downloads, repo link) to defeat slopsquatting.
4. **Blast-Radius & SLSA Assessment (`CICD-SEC-9`):** Map CI identities -> secrets -> writable prod targets; assess SLSA v1.2 Build/Source Track, CycloneDX 1.7 / SPDX 3.0.1 SBOM + VEX (`not_affected`), and Sigstore `cosign` verification.
5. **Gate & Regression Design:** Produce hardened YAML patches, calibrated SARIF PR gates (block Critical/KEV/secrets/PPE), and `tdd` security regression hooks.

## Safety Constraints & Escalation
- Never trigger live CI release jobs, push tags, or install unverified AI-suggested packages on the host.
- Escalate immediately to `sec-blue-team-ir-and-forensics` if leaked active credentials or compromised actions/packages are found.
