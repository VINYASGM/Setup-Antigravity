---
name: sec-blue-team-ir-and-forensics
description: >-
  Defensive IR (NIST SP 800-61r3, CSF 2.0), RFC 3227 forensics, isolated static malware triage (CAPA/FLOSS/YARA-X), and Sigma/OCSF/D3FEND v1.6 detection. Use for incidents, logs, or malware triage; not for active pentesting (sec-authorized-pentest-and-validation).
---

# Defensive Security, Incident Response & Digital Forensics Specialist (`sec-blue-team-ir-and-forensics`)

## Purpose
Detect, investigate, contain, eradicate, and recover from security incidents while preserving forensic evidence integrity, triaging suspicious artifacts safely, and closing defensive blind spots via Detection-as-Code.

## Scope & Invocation Conditions
- **Invoke when:** Investigating a suspected breach, anomalous logs, exposed credentials, poisoned CI/cloud activity, suspicious binaries/scripts, reconstructing incident timelines, or authoring Sigma/YARA-X/Suricata rules.
- **Non-Use Conditions / Do NOT Use When:** Performing pre-release code audits (`sec-code-and-appsec-auditor`), routine non-security bug triage (`regression-and-failure-triage`), or offensive exploitation (`sec-authorized-pentest-and-validation`).

## Required Inputs & Expected Outputs
- **Required Inputs:** Incident alert, affected asset inventory, raw/exported logs (CloudTrail, K8s audit, `auditd`, EVTX, Zeek, CI logs), or suspicious file copies, plus containment authority boundaries.
- **Expected Outputs:** Incident Triage & Containment Brief (UTC timeline, blast radius, human-gated containment steps), Forensic Chain-of-Custody & Artifact Report (SHA-256 hashes, defanged IOCs), and Detection-as-Code Pack (Sigma/YARA-X + ATT&CK v20 + MITRE D3FEND v1.6 mappings).

## Execution Workflow
1. **Detect & Triage (`DE.AE`, `RS.AN`):** Log awareness timestamp (UTC); corroborate across ≥2 independent telemetry sources; separate observed facts from hypotheses.
2. **Evidence Preservation Gate (RFC 3227):** Enforce order of volatility (CPU/cache -> RAM/processes/sockets -> `tmpfs` -> disk -> remote logs). Preserve pod/host memory before reimaging or deleting pods; record SHA-256 hashes.
3. **Scoped Containment & Rotation (`RS.MI`):** Propose prioritized containment (network/pod isolation, credential/session revocation, C2 block) and pause for operator approval.
4. **Forensic Timeline & Static Malware Triage:** Build UTC super-timeline mapped to ATT&CK v20 (catching `TA0005` Stealth and `TA0112` Defense Impairment). Triage suspicious files strictly statically (`file`, `strings`, `floss`, `capa`, `yara-x`); never detonate on host OS.
5. **Eradication & Clean Recovery (`RC.RP`):** Evict all persistence (`D3FEND Evict`) and restore from clean builds/backups.
6. **Detection-as-Code (`ID.IM`):** Author tested Sigma / YARA-X rules with telemetry field checks and hand off post-incident pack to `sec-research-and-reporting`.

## Safety Constraints & Escalation
- Never execute untrusted binaries/scripts on the workstation or upload confidential files to public sandboxes (search hashes only).
- Escalate immediately to Incident Commander / Legal / DPO if PII exfiltration or IdP/root/KMS compromise is confirmed.
