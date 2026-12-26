---
name: sec-code-and-appsec-auditor
description: >-
  Deep white-box AppSec audits mapped to OWASP Top 10:2025 (A01-A10), 2026 CWE Top 25, ASVS 5.0, SARIF 2.1.0 triage, A10 fail-open/TOCTOU, and AI code. Use for high-risk modules or codebase audits; not for quick PR hygiene (security-review) or live exploits.
---

# Application Security & Secure Code Auditor (`sec-code-and-appsec-auditor`)

## Purpose
Identify, verify, and eliminate source-level vulnerabilities through source-to-sink taint tracing, business-logic and exception-path auditing, SARIF 2.1.0 triage, and AI-generated code scrutiny.

## Scope & Invocation Conditions
- **Invoke when:** Auditing a codebase or critical module (auth/authz, payments/ledger, file upload/archive extraction, deserialization, query builders, shell wrappers, C/C++/unsafe Rust), triaging Semgrep/CodeQL SARIF 2.1.0, or classifying bugs from `debug`.
- **Non-Use Conditions / Do NOT Use When:** Doing quick routine PR security checklists (`security-review`), reviewing REST/GraphQL protocol specs & HTTP headers (`sec-web-and-api-auditor`), auditing CI/dependencies (`sec-devsecops-and-supply-chain`), or implementing functional refactors (`feature-dev`, `simplify`).

## Required Inputs & Expected Outputs
- **Required Inputs:** Repository source paths (or git diff) and optional OASIS SARIF 2.1.0 output.
- **Expected Outputs:** Canonical 13-field findings (`../../references/sec-finding-schema-and-scoring.md`) with `file:line`, source-to-sink traces, Base/Variant CWEs, OWASP Top 10:2025 tags, ASVS 5.0 refs, and triaged SARIF disposition (`CONFIRMED`/`POTENTIAL`/`FALSE_POSITIVE`).

## Execution Workflow
1. **Attack Surface & Entry-Point Mapping:** Enumerate routes, RPC handlers, background workers, webhooks, file parsers, and auth middleware.
2. **Automated SAST & SARIF Ingestion (Optional/Local):** Run local read-only scanners (`semgrep scan --config auto --sarif`) if installed and parse `codeFlows` + `partialFingerprints`.
3. **High-KEV Sink Sweep (`2026 CWE Top 25`):** Inspect command/code execution (`CWE-78`/`94`), raw SQL/NoSQL (`CWE-89`), path traversal/Zip Slip (`CWE-22`), unsafe deserializers (`pickle`, `ObjectInputStream`, `yaml.load`, `CWE-502`), XSS (`CWE-79`), and SSRF (`CWE-918`/`A01:2025` pre-connect + redirect checks blocking RFC1918/loopback/`169.254.169.254`).
4. **Access Control & Business Logic Walk (`A01:2025`, `A07:2025`):** Trace authentication -> role check (`CWE-862`) -> object/tenant ownership predicate (`CWE-639`); check replay/race/state-machine integrity.
5. **A10:2025 Fail-Open & Error-Path Inspection:** Audit `try`/`catch`, timeouts, and multi-step transactions for fail-open auth (`CWE-636`), partial-transaction corruption, TOCTOU (`CWE-362`/`367`), and verbose error leaks (`CWE-209`).
6. **AI-Generated Code Audit & False-Positive Pruning:** Flag hallucinated imports (hand off to `sec-devsecops-and-supply-chain`), bypassed TLS (`rejectUnauthorized: false`), ReDoS, and hardcoded secrets. Prune disproved SAST alerts as `FALSE_POSITIVE` with line-level proof, and emit `tdd` regression test specs.

## Safety Constraints & Escalation
- Strictly read-only static analysis; redact hardcoded secrets (`[REDACTED:<TYPE>]`).
- Hand off crypto/JWT defects to `sec-crypto-and-identity-auditor`, HTTP/CORS/CSP to `sec-web-and-api-auditor`, and runtime PoC candidates to `sec-authorized-pentest-and-validation`.
