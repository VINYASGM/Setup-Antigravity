---
name: security-review
description: >-
  Threat-driven AppSec reviews against OWASP Top 10:2025, ASVS 5.0.0, and API Top 10:2023. Use when auditing authentication, authorization, JWT/sessions, input handling, secrets, SSRF, or security diffs; not for general style reviews (code-review).
---

# Application Security Review

## 1. Purpose
Identify real, exploitable security vulnerabilities and systemic architectural weaknesses—mapping every finding to current 2025/2026 standards (OWASP Top 10:2025, ASVS 5.0.0, API Top 10:2023) with concrete attack paths, severity, and trade-off-aware remediations.

## 2. Invocation Conditions
- Auditing authentication, authorization, session/token handling, cryptography, file uploads, external integrations, PII/financial data flows, or deployment/CI configs.
- Pre-release or PR security gates, or auditing AI-generated code for systemic bad defaults.

## 3. Inputs, Outputs & Prerequisites
- **Required Inputs:** Audit scope (changed files, subsystem, or full repo); target ASVS assurance level (`L1` baseline, `L2` default for customer/sensitive data, `L3` high-assurance); whether output is report-only or includes fixes.
- **Expected Outputs:** Threat-surface summary, prioritized Security Findings Register (citing OWASP Top 10:2025 / `v5.0.0-X.Y.Z` / API Top 10:2023 + `path:line` + exploit scenario + remediation), automated scanner results, and explicit coverage exclusions.
- **Prerequisites:** Only when repo layout or trust boundaries are unknown, run `codebase-analysis` (`../codebase-analysis/references/architecture-and-flow-discovery.md`). Load `GEMINI.md` and `../../references/security-checklists.md` (Sections 1–2).

## 4. Execution Procedure
1. **Map Trust Boundaries & Sensitive Assets:** Identify untrusted input sources (HTTP/GraphQL/gRPC, webhooks, uploads, third-party APIs, env/config), authentication boundaries, privileged functions, secrets, and regulated/PII data stores.
2. **Run Deterministic Scanners First (when available):** Execute existing repo security checks—SAST (`semgrep`, CodeQL), SCA (`osv-scanner`, `govulncheck`, `cargo audit`), secrets (`gitleaks`/`betterleaks`/`trufflehog`), IaC/container (`trivy`, `checkov`). Treat scanner output as input, **never as complete proof**.
3. **Audit High-Risk Code Paths Manually (OWASP Top 10:2025 & ASVS 5.0.0):**
   - **Access Control & SSRF (A01:2025 / ASVS V8 / API1, API5, API7):** Verify deny-by-default server-side enforcement; check every data-access path taking a user-supplied ID for **BOLA/IDOR** ownership validation (including background exports/batch jobs!); verify role/privilege gates (**BFLA**); verify outbound URL fetchers enforce allowlists, block private/cloud-metadata IPs, and restrict redirects.
   - **Auth, Sessions & Tokens (A07:2025 / ASVS V6, V7, V9, V10):** Check password hashing (Argon2id/bcrypt/scrypt), >=12-char rules without truncation, MFA, brute-force limits, session invalidation on logout, JWT/PASETO signature algorithm pinned in code + `exp`/`iss`/`aud` validation, OAuth PKCE/`state`/refresh-token rotation.
   - **Input, Injection & Property Authz (A05:2025 / ASVS V1, V2, V5 / API3):** Verify parameterized queries, safe OS exec APIs, output encoding, allowlisted DTO fields (no mass assignment or sensitive field leaks), safe file-upload validation (type, size, path traversal).
   - **Misconfiguration, Crypto & Supply Chain (A02, A03, A04, A08:2025):** Check headers (CSP/HSTS), non-root hardened containers, TLS 1.2+, modern crypto, zero hardcoded keys, safe deserialization, webhook HMAC verification, lockfile integrity, CI SHA pinning, and new package vetting.
   - **Logging & Exceptional Conditions (A09, A10:2025 / ASVS V16):** Verify **fail-closed** behavior on auth/policy/parsing errors, zero PII/credentials in logs, log-injection defense, and zero internal exception leakage in HTTP responses.
4. **Verify Attackability & Prioritize:** Separate confirmed exploitable flaws from defense-in-depth hardening. Assign severity (`CRITICAL` -> `LOW`) by real exploitability × blast radius, never raw scanner count.
5. **Document Exclusions & Retest Rules:** Explicitly record unreviewed components, runtime/cloud controls outside repo visibility, and exact negative security tests needed (e.g., cross-tenant BOLA access test).

## 5. Decision-Making Rules
- **IF** a live secret or private key is discovered in tracked files or Git history -> classify `CRITICAL`, instruct immediate **credential rotation/revocation** (removing from HEAD is insufficient), and invoke `configuration-and-environment`.
- **IF** a finding requires architecture changes (e.g., missing centralized authz layer) -> document both immediate surgical mitigation and structural remediation with explicit trade-offs.
- **IF** remediation is requested -> fix `CRITICAL`/`HIGH` items first and add automated negative security tests proving the exploit path is blocked.

## 6. Safety Constraints & Failure Handling
- **Safety Constraints:** Enforce `GEMINI.md`. Never echo real secret values into reports (redact to last 4 chars / location only). Never run offensive exploits against unauthorized external/production targets. Never claim "secure" or "ASVS certified" from partial review—state exact verified scope and exclusions.
- **Failure Handling:** If scanners are absent, complete thorough manual code/config audit and clearly mark automated SAST/SCA layers `UNVERIFIED`. Cap remediation loops at 3.

## 7. Validation & Completion Criteria
- **Validation Criteria:** Every finding cites `path:line`, exact OWASP/ASVS ID (`v5.0.0-X.Y.Z` / `A0X:2025`), concrete exploit scenario, and actionable fix; if fixes applied, negative security tests and clean build pass.
- **Completion Criteria:** Stakeholders have an auditable, prioritized risk register with zero fabricated assurances and explicit scope boundaries.

## 8. Reporting Format
Markdown report with **Security Verification Matrix** (`ID | Severity | Standard Ref | Location | Exploit Scenario | Recommended Fix & Trade-Off | Test Method`). Emit the JSON envelope from `../../references/structured-output-schemas.md` only for orchestrated multi-wave handoffs.

## 9. Related Skills & Non-Use Conditions
- **Related Skills:** Follows `codebase-analysis` (`../codebase-analysis/references/architecture-and-flow-discovery.md`) when layout is unknown; **pair with `debug`** when fixing an active auth/security bug (trace Defect → Infection → Failure before patching); also pairs with `backend-and-api-development`, `error-handling-and-concurrency`, `configuration-and-environment`, `dependency-audit-and-updates`, and `deploy-checklist`.
- **Do NOT Use When:** Performing general code style/maintainability review (`code-review`) or dependency version planning alone (`dependency-audit-and-updates`).
