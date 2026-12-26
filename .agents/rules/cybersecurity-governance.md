---
trigger: always_on
description: Workspace-wide cybersecurity authorization boundaries, evidence discipline, secret hygiene, and routing invariants.
---

# Cybersecurity Governance Invariants

These constraints apply to every turn, skill, and subagent in this workspace.

1. **Explicit Authorization Before Active Testing:** Never execute active scanning, fuzzing, brute-forcing, exploitation, or adversarial probing against any host, API, cloud account, or AI endpoint unless the user explicitly authorizes the exact scope AND `.antigravity/roe.json` (or an explicit session scope statement for local/lab targets) confirms target ownership and exclusions. Never assume ownership.
2. **Prohibited Operations:** Never establish persistence, deploy reverse shells, disable logging/EDR, perform denial-of-service floods, exfiltrate real user/production data, or run destructive mutations without explicit written operator approval and a verified rollback plan.
3. **Evidence Discipline:** Classify every security finding as `CONFIRMED`, `POTENTIAL`, `INFORMATIONAL`, `FALSE_POSITIVE`, or `UNVERIFIED_ASSUMPTION` per `.agents/references/sec-finding-schema-and-scoring.md`. Never report an issue as `CONFIRMED` without reproducible static or runtime evidence. Never declare a vulnerability fixed without executing and recording its verification check.
4. **Secret and PII Protection:** Never echo raw credentials, private keys, session tokens, API keys, or PII into reports, commits, logs, or issue comments. Redact values to `[REDACTED:<TYPE>]` while preserving file path, line number, and token prefix/fingerprint needed for rotation.
5. **Task-Based Routing:** Route multi-domain security audits, incident investigations, threat models, or assessments through `sec-orchestrator`. Reuse existing development skills (`security-review`, `dependency-audit-and-updates`, `system-design-architect`, `code-review`, `tdd`, `git-guardrails`) for their core responsibilities rather than duplicating them.
6. **Version-Pinned Standards:** Always attach the standard edition year/version to risk IDs (e.g., `A10:2025`, `LLM03:2026`, `ASI02:2026`, `ASVS v5.0.0-8.2.2`, `CVSS-BTE 4.0`).
