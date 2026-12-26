# Security Verification Checklists (Shared Reference)

Load on demand from `security-review` and `code-review`. *(For WCAG 2.2 Level AA & WAI-ARIA APG checklists, see [accessibility-checklist.md](./accessibility-checklist.md) — intentionally deduplicated.)*

## 1. OWASP Top 10:2025 Code & Architecture Audit Grid

| ID | Category (2025 Edition) | Concrete Verification Checks |
| --- | --- | --- |
| **A01:2025** | Broken Access Control (includes SSRF) | Deny-by-default server-side authz on every endpoint/resolver; object-level ownership checks (BOLA/IDOR) & function-level role checks (BFLA); strict CORS; outbound URL allowlisting + block private/cloud-metadata IPs + disable blind redirects (SSRF). |
| **A02:2025** | Security Misconfiguration | Repeatable hardened defaults across dev/stage/prod; debug mode off; minimal container (`runAsNonRoot`, read-only root FS); security headers (CSP, HSTS, `X-Content-Type-Options`); no default credentials or open admin consoles. |
| **A03:2025** | Software Supply Chain Failures (NEW) | Strict lockfile installs; SBOM (CycloneDX/SPDX); OSV/CVE reachability scan; verify new package existence/age/maintainers (anti-slopsquatting); disable unnecessary install lifecycle scripts; dependency cooldowns; pin CI actions to full 40-char SHAs + least-privilege tokens. |
| **A04:2025** | Cryptographic Failures | TLS 1.2+ everywhere; modern AEAD/hashing (no MD5/SHA1/DES/ECB); CSPRNG for tokens/IVs; unique IVs/nonces; Argon2id/bcrypt/scrypt for passwords; zero hardcoded keys; no secrets/PII in URLs. |
| **A05:2025** | Injection | Parameterized SQL/ORM queries; safe OS process APIs (argument arrays, never shell interpolation); context-aware output encoding (HTML/JS/CSS/URL); strict schema validation (allowlists). |
| **A06:2025** | Insecure Design | Threat-modeled sensitive flows (checkout, password reset, MFA enrollment, invites); business-logic rate limits/anti-automation; trust boundaries explicitly enforced. |
| **A07:2025** | Authentication Failures | >=12-char passwords without truncation; MFA for privileged/sensitive flows; anti-brute-force throttling; server-side session invalidation on logout; short-lived signed tokens with algorithm pinned in code (never `alg: none` or token-chosen alg), validating `exp`, `iss`, `aud`. |
| **A08:2025** | Software or Data Integrity Failures | Avoid unsafe deserialization (`pickle`, `yaml.load`, Java native deserialization); verify webhook HMAC signatures (constant-time compare); verify CI/CD artifact integrity & SLSA provenance. |
| **A09:2025** | Security Logging & Alerting Failures | Structured audit logs for auth/authz failures and sensitive actions; log-injection sanitization; zero passwords/tokens/PII in logs; active alerting on clustered failures. |
| **A10:2025** | Mishandling of Exceptional Conditions (NEW) | **Fail closed** on auth/policy/parsing errors; catch and normalize unhandled exceptions at boundaries (RFC 9457 with opaque `instance` ID; full trace only in server logs); prevent partial-state corruption and TOCTOU race conditions. |

## 2. OWASP ASVS 5.0.0 & API Security Top 10:2023 Anchors

- **ASVS 5.0.0 (May 2025; 17 chapters V1–V17):** Always cite with version prefix (`v5.0.0-X.Y.Z`). Target **L1** for baseline/low-risk, **L2** for customer PII/financial/standard business apps, **L3** for high-assurance/regulated systems. Pay particular attention to **V3 (Web Frontend)**, **V8 (Authorization — record-level `v5.0.0-8.2.2`)**, **V9 (Self-Contained Tokens)**, **V10 (OAuth/OIDC — PKCE, `state`, refresh rotation)**, and **V16 (Security Logging & Error Handling)**.
- **OWASP API Security Top 10 (2023 — current edition):** Explicitly verify **API1 BOLA**, **API2 Broken Auth**, **API3 BOPLA** (excessive data exposure + mass assignment via allowlisted DTOs), **API4 Unrestricted Resource Consumption** (pagination caps, payload limits, query depth/cost limits, rate limits), **API5 BFLA**, **API6 Sensitive Business Flows**, **API7 SSRF**, **API8 Misconfiguration**, **API9 Improper Inventory** (no zombie/unpatched `/v1` routes), **API10 Unsafe Consumption of Third-Party APIs** (validate/sanitize external responses, enforce timeouts & TLS).
