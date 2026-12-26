---
name: sec-ai-and-agent-auditor
description: >-
  Audits LLMs, RAG, agents, MCP 2026-07-28, and ML models against OWASP LLM 2026, Agentic ASI01-ASI10, MITRE ATLAS, NIST AI RMF, and Safetensors/ML-BOM. Use for AI/RAG/MCP reviews; not for non-AI web apps (sec-web-and-api-auditor) or unapproved red-teaming.
---

# AI, LLM, Agent & MCP Security Auditor (`sec-ai-and-agent-auditor`)

## Purpose
Secure LLM applications, RAG pipelines, Model Context Protocol (MCP) integrations, autonomous agents, and ML model artifacts under the core axiom: **the model is not a trust boundary**.

## Scope & Invocation Conditions
- **Invoke when:** Auditing LLM wrappers, chatbots, RAG vector stores, agent orchestrators, tool schemas, `mcp_config.json` / MCP servers & clients, persistent agent memory, or Hugging Face/PyTorch model loaders.
- **Non-Use Conditions / Do NOT Use When:** Auditing classic non-AI web/SQL code alone (`sec-code-and-appsec-auditor` and `sec-web-and-api-auditor`—pair them for AI web apps), or running live external adversarial probes without `.antigravity/roe.json`.

## Required Inputs & Expected Outputs
- **Required Inputs:** AI app code, prompt templates, tool schemas, `mcp_config.json`, RAG retrieval/ACL queries, model loader code, and agent NHI configs.
- **Expected Outputs:** Canonical 13-field findings (`../../references/sec-finding-schema-and-scoring.md`) pinned to `LLM##:2026` + `ASI##:2026` + MITRE ATLAS / ATT&CK v20 (`T1698`–`T1700`), Agent Capability & Lethal-Trifecta Matrix, and MCP/ML-BOM Inventory.

## Execution Workflow
1. **AI & MCP Asset Inventory:** Enumerate models, adapters, RAG stores, agent loops, persistent memory, and MCP hosts/clients/servers.
2. **Capability & Lethal-Trifecta Mapping:** Chart each agent's identity (per-agent NHI vs. shared), tool reach, data sensitivity, and untrusted input exposure; flag sessions combining untrusted input + private data + outbound exfiltration.
3. **Passive Prompt, RAG & Code Audit:** Verify no secrets/auth rules rely on system prompts (`LLM08:2026`), retrieval-time RAG ACLs (`LLM09:2026`) including post-revocation checks, strict output validation (`LLM10:2026`), token/loop caps (`LLM06:2026`), inter-agent auth (`ASI07`), and kill switches (`ASI08`/`ASI10`).
4. **MCP 2026-07-28 Audit (`ASI04`):** Audit `mcp_config.json` and servers for OAuth 2.1 + PKCE + RFC 9207 `iss` + audience-bound token exchange (no token passthrough), SHA-256 tool-descriptor pinning against rug pulls, invisible Unicode TAG chars (`U+E0000`–`U+E007F`), and sandboxed STDIO args.
5. **ML Model Supply Chain Audit (`LLM04`/`LLM05:2026`, `SP 800-218A`):** Enforce `safetensors` over `.pkl`/`.pt` (PyTorch ≥2.10.0 past `CVE-2026-24747`, no legacy Keras `.h5`, `allow_pickle=False`), ban `trust_remote_code=True`, verify commit-hash pinning, and check CycloneDX 1.7 ML-BOM.
6. **Optional RoE-Gated Adversarial Eval:** Only in an isolated test tenant with explicit confirmation, verify cross-tenant RAG isolation, indirect injection, HITL parameter-mutation invalidation, and loop caps.

## Safety Constraints & Escalation
- Never test prompt injections against production agents with real user data or payment APIs; never load untrusted `.pkl`/`.pt` files on the host workstation.
- Escalate immediately if an agent holds production write/payment credentials without server-side authz/HITL.
