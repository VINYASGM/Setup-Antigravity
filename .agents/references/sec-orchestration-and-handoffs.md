# Cybersecurity Orchestration, DAG Routing & Conflict Resolution

## 1. Task Archetype Routing Matrix (Minimal-Sufficient Selection)

Invoke ONLY the skills required by the target surface. Never run all 12 skills on a single prompt.

| Task Archetype | Stage 1 (Context / Entry) | Stage 2 (Parallel Specialists) | Stage 3 (Conditional / Gate) | Stage 4 (Consolidation) |
| --- | --- | --- | --- | --- |
| **T1: Full Repository Audit** | `codebase-analysis` | `sec-code-and-appsec-auditor`, `sec-devsecops-and-supply-chain`, `sec-crypto-and-identity-auditor` (+ `sec-web-and-api-auditor` if web/API; + `sec-cloud-and-container-auditor` if IaC/K8s) | `sec-authorized-pentest-and-validation` (ONLY if local lab + RoE approved) | `sec-research-and-reporting` |
| **T2: Design & Threat Model** | `system-design-architect` | `sec-architecture-and-threat-modeling` (+ `sec-ai-and-agent-auditor` if LLM/agent; + `sec-crypto-and-identity-auditor` if auth/KMS) | Human design-decision sign-off | `sec-research-and-reporting` |
| **T3: Web / API Assessment** | Stack & spec intake | `sec-web-and-api-auditor`, `sec-crypto-and-identity-auditor`, `sec-code-and-appsec-auditor` | `sec-authorized-pentest-and-validation` (RoE-gated) | `sec-research-and-reporting` |
| **T4: PR / Diff Security Gate** | `security-review` | Escalate to `sec-code-and-appsec-auditor` or `sec-web-and-api-auditor` ONLY on high-risk sinks/authz/crypto/IaC/CI | `tdd` / `testing-strategy` | Inline PR findings (`code-review`) |
| **T5: Cloud / Docker / K8s** | Manifest & IaC inventory | `sec-cloud-and-container-auditor`, `sec-network-and-os-hardening`, `sec-devsecops-and-supply-chain` | `deploy-checklist` | `sec-research-and-reporting` |
| **T6: CI/CD & Supply Chain** | Workflow & lockfile inventory | `sec-devsecops-and-supply-chain`, `sec-crypto-and-identity-auditor`, `sec-cloud-and-container-auditor` | `git-guardrails` | `sec-research-and-reporting` |
| **T7: Incident Response / DFIR** | `sec-blue-team-ir-and-forensics` | `sec-network-and-os-hardening` and/or `sec-cloud-and-container-auditor` | Human approval for containment | `sec-research-and-reporting` |
| **T8: AI / LLM / Agent / MCP** | Model, RAG & MCP inventory | `sec-ai-and-agent-auditor`, `sec-architecture-and-threat-modeling`, `sec-web-and-api-auditor` | `sec-authorized-pentest-and-validation` (RoE-gated) | `sec-research-and-reporting` |
| **T9: Host / Network Hardening** | Asset & OS role inventory | `sec-network-and-os-hardening`, `sec-crypto-and-identity-auditor` | `configuration-and-environment` | `sec-research-and-reporting` |

## 2. Inter-Skill Handoff Envelope
- `handoff_id`: unique ID
- `from_skill -> to_skill`
- `reason`: e.g., `"Unverified SSRF sink requires dynamic IMDSv2/redirect validation"`
- `context_artifacts`: exact file paths, endpoints, CWE IDs, or SARIF locations
- `required_gate`: `NONE | ROE_AUTHORIZATION | HUMAN_APPROVAL`

## 3. Conflict Resolution Precedence
1. Verified Runtime/PoC Evidence supersedes static inference.
2. Verified Static Dataflow / Effective Config (`sshd -T`, resolved K8s manifest, verified call graph) supersedes unverified scanner output.
3. Root-Cause CWE Taxonomy governs primary classification (e.g., auth timeout fail-open is `CWE-636` / `A10:2025`, with `A01:2025` as impact).
4. Higher-Assurance Context (`CVSS-BTE` with local controls) supersedes generic `CVSS-B`.
5. Unresolved disputes MUST be surfaced explicitly under `Adjudication Notes` for human decision.

## 4. Mandatory Human-Approval Gates
Pause for explicit operator sign-off before:
- Invoking `sec-authorized-pentest-and-validation` or any active probe tool.
- Running adversarial prompts/tool-call tests against non-isolated AI/MCP environments.
- Applying live containment actions (network isolation, key revocation, firewall/IAM edits).
- Merging security fixes into source code or CI workflows (hand off to dev skills + PR review).
