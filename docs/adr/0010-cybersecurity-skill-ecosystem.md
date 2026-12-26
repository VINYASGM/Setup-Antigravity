# ADR-0010: Modular Cybersecurity Skill Ecosystem and Deterministic Safety Controls

- **Status**: Accepted
- **Date**: 2026-12-26
- **Authors**: Principal Cybersecurity Architect / Workspace Maintainer
- **Tags**: #architecture #security #guardrails #skills

## Context & Problem Statement
The Antigravity workspace (`Setup-Antigravity`) contains 49 software engineering, architecture, debugging, UI/UX, and release skills, 3 custom agents, 4 workspace rules, and lifecycle hook scripts (`shell-sandbox.js`, `branch-guard.js`, etc.). Existing security coverage was limited to developer-hygiene baselines (`security-review`, `security-checklists.md`, `dependency-audit-and-updates`, and `system-design-architect/references/security-architecture.md`). Modern 2025–2026 software lifecycles require full-spectrum cybersecurity engineering—covering threat modeling, OWASP Top 10:2025 (including Supply Chain and A10 Exceptional Conditions), OWASP API Top 10:2023, ASVS 5.0, Cloud/Kubernetes/eBPF, CI/CD & slopsquatting, authorized PTES/WSTG validation, NIST SP 800-61r3 DFIR, PQC/NIST IR 8547 & NHI Top 10, and AI/Agentic/MCP security—without violating ADR-0009's context-optimization invariants or Antigravity's customization discovery ceiling.

## Decision Drivers
1. Prevent ambiguous routing and token bloat from splitting cybersecurity into 21 separate roles.
2. Quarantine active offensive validation behind deterministic Rules of Engagement (`.antigravity/roe.json`) and hook enforcement.
3. Reuse existing workspace skills (`security-review`, `dependency-audit-and-updates`, `system-design-architect`, `tdd`, `git-guardrails`) without duplication.
4. Keep every `SKILL.md` description `<= 280` chars with explicit negative boundaries per Layer A `audit-skills.js`.

## Considered Options
1. **Option 1**: Create 21 standalone security skills.
2. **Option 2**: Consolidate 21 candidate roles into 12 bounded `sec-*` skills backed by 4 shared `sec-*.md` references, 1 always-on rule, 2 ADR-0007-compliant subagents, and `security-guard-hook.js`.

## Decision Outcome
Chosen Option: **Option 2** because it delivers full SDLC cybersecurity coverage with minimal discovery overhead and deterministic safety enforcement.

### Positive Consequences
- Full SDLC cybersecurity coverage across 12 domain-cohesive `sec-*` skills (61 total workspace skills).
- Deterministic protection against unauthorized external scans, prohibited commands (reverse shells, DoS, log tampering, persistence), and leaked credentials via `.antigravity/scripts/security-guard-hook.js`.
- Shared finding schema, verification tiers, standards crosswalk, and safety policy centralized in 4 `.agents/references/sec-*.md` files.

### Negative Consequences / Tradeoffs
- Adds 12 skill descriptions and 1 always-on rule (`cybersecurity-governance.md`) to baseline context, requiring strict `<= 280`-char description discipline.
- External CLI scanners (`semgrep`, `trivy`, `checkov`, `zizmor`, `gitleaks`, `cdxgen`, `capa`, `floss`, `modelscan`) remain optional local dependencies; absent tools must be disclosed as `UNVERIFIED_ASSUMPTION`.

## Invariants & Compliance Rules
1. 11 `sec-*` skills are strictly passive/defensive; active validation is quarantined inside `sec-authorized-pentest-and-validation` behind `.antigravity/roe.json` and `security-guard-hook.js`.
2. `security-auditor` (`commandExecutionPolicy: "off"`) and `security-responder` (`commandExecutionPolicy: "sandbox"`) obey ADR-0007 (no hardcoded `tools:` allowlist).
3. All findings use the 13-field canonical schema, 5 verification tiers, and version-pinned standard IDs (`A10:2025`, `LLM03:2026`, `ASI02:2026`, `CVSS-BTE 4.0`).
