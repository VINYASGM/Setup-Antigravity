# Canonical Security Finding Schema & Risk Prioritization Standard

All `sec-*` skills and security subagents MUST emit findings adhering to this schema and scoring standard.

## 1. Five-Tier Verification Status (Mandatory)
| Status | Strict Qualification Criteria |
| --- | --- |
| `CONFIRMED` | Directly reproduced via authorized test/PoC OR verified unambiguous vulnerable config/taint-to-sink path with zero effective mitigating control in the execution path. |
| `POTENTIAL` | Plausible vulnerability, reachable CVE candidate, or missing defense-in-depth control where full runtime exploitability or upstream mitigation could not be verified. |
| `INFORMATIONAL` | Security hardening recommendation, architectural smell, or hygiene observation lacking a direct exploitation path. |
| `FALSE_POSITIVE` | Scanner/automated alert disproved with concrete counter-evidence (e.g., distro backport verified, unreachable symbol, validated sanitizer in path). |
| `UNVERIFIED_ASSUMPTION` | Component, tenant boundary, runtime config, or third-party control outside available evidence; MUST be recorded in Scope Limitations. |

**Non-Negotiable Invariants:**
- Never assign `CONFIRMED` without citing verbatim file/line/config/trace evidence.
- Never mark any finding `RESOLVED` without executing and logging the exact `verification_method` output.

## 2. Canonical 13-Field Finding Schema
```json
{
  "finding_id": "SEC-2026-001",
  "title": "Concise root-cause title",
  "source_skill": "sec-code-and-appsec-auditor",
  "verification_status": "CONFIRMED | POTENTIAL | INFORMATIONAL | FALSE_POSITIVE | UNVERIFIED_ASSUMPTION",
  "confidence": "HIGH | MEDIUM | LOW",
  "category": {
    "cwe_id": "CWE-636 (Base/Variant preferred; avoid Pillar CWEs)",
    "owasp_id": "A10:2025 | API1:2023 | LLM03:2026 | ASI02:2026 | CICD-SEC-4 | NHI5:2025",
    "asvs_ref": "v5.0.0-8.2.2 (optional)",
    "attack_or_atlas_id": "T1190 | AML.T0051 (optional)",
    "d3fend_ref": "D3-EAL (optional)"
  },
  "affected_component": {
    "asset_type": "code | api | config | container | cloud_iam | pipeline | model | host",
    "location": "repo-relative path:line-range, endpoint URI, ARN, or image@sha256",
    "symbol_or_resource": "function/class/k8s-object/role name"
  },
  "evidence": {
    "summary": "Exact observed behavior or taint path (source -> sanitizer/missing -> sink)",
    "artifact_excerpt": "Sanitized snippet with secrets replaced by [REDACTED:<TYPE>]",
    "sarif_fingerprint": "optional SARIF partialFingerprint"
  },
  "reproducibility": "Deterministic steps or minimal test case to reproduce",
  "preconditions": "Required auth level, network position, race window, or Attack Requirements (AT)",
  "attack_surface": "internet | authenticated_user | cross_tenant | internal_vpc | ci_runner | untrusted_rag",
  "exploitability": {
    "reachability": "PROVEN_REACHABLE | LIKELY_REACHABLE | UNVERIFIED | UNREACHABLE",
    "cve_id": "CVE-YYYY-NNNNN or N/A",
    "cisa_kev": false,
    "epss_score": null,
    "exploit_maturity": "A (Attacked) | P (PoC) | U (Unreported) | X (Not Defined)"
  },
  "technical_impact": {
    "vulnerable_system": "VC:H/VI:H/VA:N",
    "subsequent_system": "SC:L/SI:N/SA:N",
    "narrative": "Concrete technical consequence upon exploitation"
  },
  "business_impact": "Data sensitivity, tenant blast radius, financial/regulatory/availability impact",
  "severity": {
    "cvss_version": "4.0",
    "score_type": "CVSS-B | CVSS-BT | CVSS-BE | CVSS-BTE",
    "vector": "CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:H/VA:N/SC:N/SI:N/SA:N",
    "score": 8.7,
    "band": "NONE (0.0) | LOW (0.1-3.9) | MEDIUM (4.0-6.9) | HIGH (7.0-8.9) | CRITICAL (9.0-10.0)",
    "supplemental": "S:N/AU:Y/R:A/V:C/RE:M/U:Red (context only; does not alter score)",
    "ssvc_decision": "ACT | ATTEND | TRACK_STAR | TRACK"
  },
  "remediation": {
    "root_cause_fix": "Specific code/config change eliminating the weakness",
    "compensating_control": "Interim mitigation if immediate root fix is blocked",
    "owner_skill_or_team": "backend-and-api-development | devops | etc."
  },
  "verification_method": "Exact automated test, command, or re-test assertion proving closure",
  "handoff_targets": ["sec-authorized-pentest-and-validation"]
}
```

## 3. Multi-Signal Risk Prioritization Matrix (KEV + EPSS + CVSS v4.0 + SSVC)

CVSS Base (`CVSS-B`) measures intrinsic technical severity, NOT organizational risk. Always enrich to `CVSS-BE` or `CVSS-BTE` and treat published NVD v4.0 scores as inputs to verify.

| Priority Tier | SSVC Action | Trigger Condition (First Match Wins) | Default Remediation SLA |
| --- | --- | --- | --- |
| **P0 — Immediate** | **ACT** | Listed in **CISA KEV** (or `E:A`) on a reachable/exposed asset, OR `CONFIRMED` unauthenticated RCE / full tenant takeover / exposed prod root credentials. | 24–72 hours (or CISA BOD due date) |
| **P1 — Urgent** | **ATTEND** | Reachable `CVSS-BTE >= 9.0`, OR `CVSS-BTE 7.0–8.9` with **EPSS >= 0.20** (or `E:P`) on internet/multi-tenant surface, OR critical attack-chain enabler. | 7–14 days |
| **P2 — Scheduled** | **TRACK\*** | Reachable `CVSS-BTE 4.0–8.9` with low likelihood (`EPSS < 0.20`, `E:U`), OR mitigated High finding behind verified compensating control. | 30 days |
| **P3 — Planned** | **TRACK** | `CVSS-BTE 0.1–3.9` (Low), defense-in-depth hardening, or confirmed unreachable library CVE (document VEX `not_affected`). | Next release / 90 days |
