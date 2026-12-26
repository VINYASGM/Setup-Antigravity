# Security, Privacy & Accessibility Architecture Reference

Load this reference during Phase 4–5 security modeling, auth design, compliance review, or brownfield security audits. Security, privacy, and accessibility are structural constraints—never post-hoc UI polish.

## 1. Threat Modeling (STRIDE per Trust Boundary)

Mark explicit **trust boundaries** (Public Internet -> Edge/CDN -> App/API -> Internal Services -> Data Stores -> Third-Party APIs) on your C4 Container diagram, then analyze every crossing with STRIDE:

| Threat | Core Architectural Control |
| :--- | :--- |
| **S — Spoofing** | OAuth 2.1 + PKCE (`S256`), WebAuthn/Passkeys, asymmetric JWT validation (`iss`, `aud`, `exp`, `alg` allowlist—reject `none`), mTLS/private-key JWT for service-to-service, HMAC webhook signatures. |
| **T — Tampering** | TLS 1.2/1.3 everywhere, parameterized queries only, strict server-side schema validation, tamper-evident audit logs, payload integrity checks. |
| **R — Repudiation** | Append-only audit trails recording actor ID, tenant ID, action, timestamp, and correlation ID for all security and financial mutations. |
| **I — Information Disclosure** | Encryption in transit and at rest (KMS envelope encryption), mandatory tenant scoping on every query (PostgreSQL RLS or repository `tenant_id` predicates), explicit response DTO projection, log/trace secret redaction, zero sensitive PII in JWT payloads. |
| **D — Denial of Service** | Layered rate limiting (edge + user + sensitive flows), max payload & pagination caps, GraphQL query depth/cost caps, timeouts, circuit breakers, load shedding. |
| **E — Elevation of Privilege** | Deny-by-default authorization, explicit object-level and function-level checks on every handler, least-privilege IAM roles, VPC segmentation and strict egress controls. |

## 2. Mandatory OWASP Architectural Defenses

- **OWASP API Security Top 10 (2023 — Current Baseline):**
  - **API1 (BOLA / IDOR) — #1 API Risk:** Every handler accepting an object ID must authorize `(actor, action, resource_owner/tenant)` at the domain/data layer—never rely on UUID obscurity. Write automated cross-tenant access tests in CI.
  - **API2 (Broken Authentication):** Enforce OAuth 2.1, short-lived access tokens (5–15 min), refresh token rotation + reuse-detection revocation, and rate limits on login/OTP endpoints.
  - **API3 (BOPLA):** Explicitly allowlist writable input properties (block mass assignment such as `role: "admin"`) and project only intended response fields (block excess data exposure).
  - **API4 (Unrestricted Resource Consumption) & API6 (Sensitive Business Flows):** Bound upload sizes, pagination, and compute timeouts; add anti-automation quotas/friction on OTP, coupon, checkout, and export endpoints.
  - **API5 (BFLA):** Separate administrative endpoints and enforce explicit function-level authorization middleware; never rely on UI hiding.
  - **API7 (SSRF) & API10 (Unsafe Third-Party Consumption):** Block DNS-resolved private/loopback/metadata IPs on outbound fetches; validate and sanitize partner responses like untrusted user input.
  - **API8 (Security Misconfiguration) & API9 (Improper Inventory Management):** Harden CORS/CSP/HSTS headers, disable verbose errors, maintain a canonical OpenAPI inventory, and decommission zombie API versions.
- **OWASP Top 10:2025 (Web) & 2026 LLM / Agentic Taxonomies:** When building AI or agent-enabled systems, design explicit architectural boundaries against **Agent Goal Hijack** (isolate untrusted user/RAG data from privileged tool instructions), **Identity and Privilege Abuse** (forbid shared overprivileged agent service accounts; scope credentials per user/task and gate destructive actions behind human approvals), **Human-Agent Trust Exploitation**, **Supply Chain** integrity risks, and **LLM05:2026 (Data and Model Poisoning)**.

## 3. Authorization Model Selection

| Model | Use When | Failure Mode / Migration Trigger |
| :--- | :--- | :--- |
| **RBAC (Role-Based)** | **Default start:** clear roles (`owner`, `admin`, `member`, `viewer`) scoped per tenant. Simple and auditable. | **Role explosion** (>20–30 bespoke roles) or inability to express record-level ownership rules. |
| **ABAC (Attribute-Based)** | Dynamic policy rules combining user, resource, and context attributes (department, clearance, region, hours). | Policy sprawl, difficult visual auditing, multi-lookup latency if uncached. Pair RBAC (coarse) + ABAC (fine). |
| **ReBAC (Relationship-Based / Zanzibar)** | Hierarchical collaborative access graphs (folders, shared docs, teams, orgs—e.g., Google Drive/GitHub model). | Adds a dedicated graph/tuple store (SpiceDB, OpenFGA) and consistency/caching complexity; overkill for flat schemas. |

## 4. Privacy by Design & Right to Erasure (GDPR Art. 17 / India DPDPA 2023)

- **Data Minimization & Segregation (Preferred First Choice):** Keep PII inside a dedicated mutable store referenced by opaque surrogate IDs (`subject_id`) from event logs, telemetry, and analytics. Deleting the mutable record satisfies erasure without touching immutable logs.
- **Crypto-Shredding (When PII Must Enter Immutable Logs or Backups):** Encrypt per-subject PII with a unique Data Encryption Key (DEK) wrapped by a KMS Key Encryption Key (KEK). Destroying the DEK renders ciphertext across replicas, event streams, and backups permanently unreadable.
- **Critical Nuance:** Crypto-shredding is *key destruction / access revocation*, not automatic legal anonymization. It fails if DEK copies survive in KMS backups, if downstream consumers persisted plaintext copies, or if derived aggregates still identify the subject. Map every PII copy and respect active legal holds.

## 5. Accessibility Architecture (WCAG 2.2 Level AA)

Accessibility imposes concrete backend, authentication, and API requirements:
- **SC 3.3.8 Accessible Authentication (AA):** Never make a cognitive function test (memorized password without autofill/paste, or distorted text CAPTCHA) the sole login path. Architect support for **WebAuthn/Passkeys**, OAuth/magic links, password-manager autofill (`autocomplete`), and uninterrupted paste. Replace text CAPTCHAs with invisible risk scoring and rate limiting.
- **SC 2.2.1 Timing Adjustable & 2.2.5 Re-authenticating:** Warn before session expiry, permit extension, and preserve in-progress form/workflow state across re-authentication.
- **SC 3.3.7 Redundant Entry & 3.3.1 Error Identification:** Persist multi-step flow state to avoid re-entering data; return field-keyed, human-readable RFC 9457 validation errors bindable programmatically to UI controls.
- **Progressive Enhancement / SSR:** Deliver semantic HTML and predictable navigation/focus state so assistive technologies and low-end devices remain operable even under slow hydration.
