---
name: sec-orchestrator
description: >-
  Coordinates multi-domain cybersecurity audits, threat models, and IR via minimal-sufficient DAGs, conflict resolution, and RoE gates. Use for multi-layer security assessments; not for single-file PR checks (security-review) or feature coding (software-engineering-orchestrator).
---

# Cybersecurity Orchestrator (`sec-orchestrator`)

## Purpose
Decompose security requests into minimal-sufficient specialist DAGs, manage structured handoffs across cybersecurity and existing development skills, resolve conflicting findings using evidence precedence, and enforce authorization gates.

## Scope & Invocation Conditions
- **Invoke when:** User asks for a comprehensive security audit, repository security review, end-to-end assessment (web/API/cloud/CI-CD/AI), incident coordination, or a security task touching ≥2 technical domains.
- **Non-Use Conditions / Do NOT Use When:** Request is a single-domain check clearly owned by one specialist, a routine PR diff check (`security-review`), a routine package version bump (`dependency-audit-and-updates`), or non-security feature engineering (`software-engineering-orchestrator`).

## Required Inputs & Expected Outputs
- **Required Inputs:** Target scope (repo path, architecture docs, API spec, cloud/K8s manifests, logs, or authorized staging target); engagement mode (`PASSIVE_DEFENSIVE` default or `AUTHORIZED_ACTIVE` with `.antigravity/roe.json`); optional compliance target (ASVS 5.0, CIS, CSF 2.0).
- **Expected Outputs:** Execution Plan (DAG: Archetypes T1–T9 in `../../references/sec-orchestration-and-handoffs.md`), Consolidated Findings Package (13-field schema in `../../references/sec-finding-schema-and-scoring.md` prioritized by KEV + EPSS + CVSS v4.0 BTE + SSVC), and Actionable Remediation Handoff to dev skills.

## Execution Workflow
1. **Scope & Safety Gate:** Default to `PASSIVE_DEFENSIVE`. If active testing is requested, verify `.antigravity/roe.json` (or local-lab status) per `../../references/sec-authorization-and-safety-policy.md` and obtain explicit operator confirmation before scheduling `sec-authorized-pentest-and-validation`.
2. **Surface Discovery:** Run lightweight repo/artifact discovery (or invoke `codebase-analysis`) to detect languages, frameworks, API specs, IaC/Docker/K8s files, CI workflows, crypto/auth modules, and AI/LLM/MCP configs.
3. **DAG Selection:** Match discovered surfaces to Archetypes T1–T9 in `../../references/sec-orchestration-and-handoffs.md`. Select only the 2–5 relevant skills.
4. **Parallel Passive Dispatch:** Execute selected passive specialists concurrently (preferring `security-auditor` subagent for read-only isolation). Require canonical 13-field findings + `handoff_targets`.
5. **Sequential Handoff & Optional Validation:** Process `handoff_targets`. Only invoke `sec-authorized-pentest-and-validation` after human gate confirmation + valid RoE.
6. **Conflict Resolution & Synthesis:** Hand merged findings to `sec-research-and-reporting` to deduplicate, resolve disputes via the 4-tier evidence hierarchy (Runtime PoC > Verified Static/Effective Config > Root-Cause CWE > Heuristic Scanner), chain findings, and score via CVSS v4.0 + KEV + EPSS + SSVC.
7. **Remediation Handoff:** Route verified remediation packages to dev skills (`feature-dev`, `backend-and-api-development`, `tdd`, `deploy-checklist`, `documentation`).

## Safety Constraints & Escalation
- Enforces `.agents/rules/cybersecurity-governance.md` and `../../references/sec-authorization-and-safety-policy.md`.
- Pause and escalate immediately if active scope is ambiguous, an active compromise/credential leak is found (pivot to `sec-blue-team-ir-and-forensics`), or a P0/P1 conflict is unresolvable.
