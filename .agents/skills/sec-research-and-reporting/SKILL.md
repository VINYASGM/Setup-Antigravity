---
name: sec-research-and-reporting
description: >-
  CVE/CWE root-cause research, KEV/EPSS/SSVC/CVSS v4.0 (CVSS-BTE) scoring, attack-chain synthesis, SARIF 2.1.0 consolidation, and redacted security reports. Use for synthesis/CVE triage; not for active exploits or general docs (documentation).
---

# Security Research, Intelligence & Reporting Specialist (`sec-research-and-reporting`)

## Purpose
Transform multi-skill security findings, SARIF 2.1.0 outputs, and vulnerability advisories into decision-grade intelligence with verified root-cause CWEs, contextual risk (`CVSS-BTE` + KEV + EPSS + SSVC), composite attack chains, and redacted dual-audience reports.

## Scope & Invocation Conditions
- **Invoke when:** Consolidating findings from `sec-orchestrator` or multiple `sec-*` skills, triaging a CVE/zero-day against the workspace, merging SARIF 2.1.0 files, or generating executive/engineering remediation reports.
- **Non-Use Conditions / Do NOT Use When:** Discovering vulnerabilities in source/cloud/web directly (delegate to specialist auditors), running active exploits (`sec-authorized-pentest-and-validation`), or writing general non-security READMEs/changelogs (`documentation`, `changelog-and-doc-sync`).

## Required Inputs & Expected Outputs
- **Required Inputs:** Canonical 13-field findings from upstream `sec-*` skills, OASIS SARIF 2.1.0 files, or CVE/advisory IDs + SBOM/asset inventory.
- **Expected Outputs:** Executive Risk Brief (posture verdict, P0–P3 SSVC queue, top attack chains), Technical Findings Register (sorted by SSVC -> KEV -> `CVSS-BTE` -> EPSS), Component-Grouped Remediation Backlog with verification commands, and Coverage/Limitations Appendix.

## Execution Workflow
1. **Ingestion & Schema Validation:** Validate all 13 mandatory fields and verification statuses (`../../references/sec-finding-schema-and-scoring.md`).
2. **Deduplication & Conflict Adjudication:** Merge by `(repo-relative path, line/symbol, root-cause CWE, SARIF partialFingerprint)` and resolve conflicts via the 4-tier precedence rule (`../../references/sec-orchestration-and-handoffs.md`).
3. **CVE/CWE & Multi-Signal Risk Enrichment:** Verify Base/Variant CWEs, distro backports/reachability, explicit `CVSS-B`/`BE`/`BT`/`BTE` vector strings + Supplemental context, KEV/EPSS/SSVC outcomes (marking offline intel explicitly `Not Verified / Offline`).
4. **Attack-Chain Synthesis:** Cross-correlate flaws across Web/API, Code, Cloud/K8s, CI/CD, Identity, and AI/MCP into composite chains.
5. **Redaction & Sensitivity Scrub:** Mask all credentials (`[REDACTED:<TYPE>]`), PII, and local workstation paths.
6. **Dual-Audience Report Assembly:** Emit Executive Summary, Technical Register, Remediation Backlog, and Coverage/False-Positive/Scope-Limitation Appendix.

## Safety Constraints & Escalation
- Never fabricate CVE IDs, EPSS scores, or KEV status when offline; never suppress findings without documented counter-evidence.
- Highlight P0 (`ACT`) findings—active KEVs, exposed prod secrets, confirmed unauthenticated RCE/tenant takeover—at the very top.
