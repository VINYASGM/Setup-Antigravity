# Antigravity Cybersecurity Skill Ecosystem — Master Architecture

## 1. Design Philosophy
This ecosystem treats cybersecurity as a coordinated, evidence-driven engineering discipline integrated directly across the software lifecycle—from PRD and architecture design through coding, PR review, CI/CD delivery, deployment, runtime monitoring, and incident response. Five architectural invariants govern every component:

1. **Least-Sufficient Orchestration:** `sec-orchestrator` invokes only the 2–5 skills required for a task's actual attack surface (Archetypes T1–T9 in `.agents/references/sec-orchestration-and-handoffs.md`).
2. **Passive-First Isolation:** 11 skills operate in passive/defensive analysis mode (with `security-auditor` read-only subagent support); active validation lives exclusively in `sec-authorized-pentest-and-validation` behind a deterministic Rules of Engagement (`.antigravity/roe.json`) gate enforced by `.antigravity/scripts/security-guard-hook.js`.
3. **Evidence Over Scanner Noise:** Every finding adheres to the 13-field canonical schema, 5-tier verification taxonomy (`CONFIRMED`, `POTENTIAL`, `INFORMATIONAL`, `FALSE_POSITIVE`, `UNVERIFIED_ASSUMPTION`), and multi-signal prioritization (`CISA KEV` -> `EPSS` -> `CVSS v4.0 BTE` -> `SSVC`) in `.agents/references/sec-finding-schema-and-scoring.md`.
4. **Non-Destructive Reuse:** Existing Antigravity engineering skills remain owners of code editing, refactoring, dependency bumping, git workflows, and general documentation; `sec-*` skills provide deep security auditing, threat modeling, validation, DFIR, and verification gates.
5. **Context Budget Discipline:** Shared taxonomies, schemas, and policies live once in `.agents/references/sec-*.md`, keeping every `SKILL.md` concise and descriptions `<= 280` chars.

## 2. Lifecycle Coverage Map
- **Plan & Design:** `to-prd` + `system-design-architect` <-> `sec-architecture-and-threat-modeling` (+ `sec-ai-and-agent-auditor` for MAESTRO/LLM; `sec-crypto-and-identity-auditor` for KMS/IAM/PQC).
- **Build & Code Review:** `feature-dev` / `backend-and-api-development` / `frontend-ui` / `database-development` -> `security-review` (fast PR gate) -> escalate high-risk diffs to `sec-code-and-appsec-auditor` & `sec-web-and-api-auditor`.
- **Test & Validate:** `tdd` / `testing-strategy` (security regression tests) + RoE-gated `sec-authorized-pentest-and-validation` (PTES / WSTG v4.2 / ATT&CK v20).
- **Build Pipeline & Deploy:** `git-guardrails` / `dependency-audit-and-updates` / `deploy-checklist` <-> `sec-devsecops-and-supply-chain` + `sec-cloud-and-container-auditor` + `sec-network-and-os-hardening`.
- **Operate, Detect & Respond:** `regression-and-failure-triage` / `debug` -> `sec-blue-team-ir-and-forensics` (NIST SP 800-61r3, RFC 3227, Sigma/YARA-X/D3FEND) -> `sec-research-and-reporting`.
