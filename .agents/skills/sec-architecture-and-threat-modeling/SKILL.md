---
name: sec-architecture-and-threat-modeling
description: >-
  Design-time security architecture reviews, Zero Trust (SP 800-207), and threat modeling (STRIDE, PASTA, LINDDUN, Attack Trees, CSA MAESTRO). Use during design/PRDs; not for source SAST (sec-code-and-appsec-auditor) or pentesting (sec-authorized-pentest-and-validation).
---

# Security Architecture & Threat Modeling Specialist (`sec-architecture-and-threat-modeling`)

## Purpose
Embed security and privacy into system designs before code is written by mapping data flows and trust boundaries, enumerating architectural threats, validating Zero Trust controls, and producing traceable security requirements and ADR inputs.

## Scope & Invocation Conditions
- **Invoke when:** Designing a new service, reviewing `Architecture.md` / ADRs / PRDs, adding authentication/multi-tenancy/payments/webhooks/AI agents, or auditing architectural trust boundaries.
- **Non-Use Conditions / Do NOT Use When:** Auditing concrete source code sinks (`sec-code-and-appsec-auditor`), reviewing Docker/K8s YAML syntax (`sec-cloud-and-container-auditor`), or writing general non-security system architecture blueprints (`system-design-architect`).

## Required Inputs & Expected Outputs
- **Required Inputs:** System architecture spec, PRD, component/API contracts (from `system-design-architect` or `codebase-analysis`), data classification, and target OWASP ASVS 5.0 level (`L1`/`L2`/`L3`).
- **Expected Outputs:** System Decomposition & Trust-Boundary Matrix (named boundary owners), Threat Model Register (STRIDE/LINDDUN/PASTA/Attack Trees/CSA MAESTRO mapped to `../../references/sec-standards-crosswalk.md`), and canonical 13-field findings (`../../references/sec-finding-schema-and-scoring.md`) + ASVS 5.0 acceptance criteria for `tdd`.

## Execution Workflow
1. **Context Ingestion:** Read architecture docs, PRDs, ADRs, and `../system-design-architect/references/security-architecture.md`. Confirm data classification and ASVS 5.0 target level.
2. **Decomposition & Boundary Mapping:** Enumerate external actors, internal processes, data stores (DB, cache, queue, vector store), and data flows. Mark every trust boundary crossing with a named owner.
3. **Methodology Selection & Threat Enumeration:**
   - Default: **STRIDE-per-interaction** across every trust-boundary crossing.
   - Add **1–2 Attack Trees** for catastrophic goals (cross-tenant takeover, fraudulent payout).
   - Add **LINDDUN** whenever PII/GDPR/DPDP is in scope; add **PASTA** for regulated financial risk alignment.
   - Add **CSA MAESTRO (Layers 1–7)** whenever LLMs, RAG, or autonomous agents exist, tracing cross-layer chains.
4. **Zero Trust & Design Invariant Check:** Verify NIST SP 800-207 tenets (no implicit network trust, per-request PDP/PEP, mTLS/workload identity), CISA ZTMM v2.0 pillars, and fail-closed `A10:2025` behavior on external dependencies.
5. **Mitigation & Verification Mapping:** Assign response (`Mitigate`/`Eliminate`/`Transfer`/`Accept` with owner & expiry), link ASVS 5.0 IDs + MITRE D3FEND v1.6 countermeasures, and emit testable security acceptance criteria.
6. **Validation Pass:** Confirm the model reflects actual code/IaC and flag undocumented flows as `UNVERIFIED_ASSUMPTION`.

## Safety Constraints & Escalation
- Strictly passive design-time analysis; never probe live external services or mutate production configs.
- Escalate to human architect/risk owner when a high-severity threat requires formal risk acceptance or a trust boundary lacks an owner.
