---
name: sec-web-and-api-auditor
description: >-
  Audits web apps, REST/GraphQL/gRPC/WebSocket APIs, OAuth 2.1/OIDC/JWT, CORS, HTTP smuggling, TLS, and CSP3/Trusted Types against API Top 10:2023 and ASVS 5.0. Use for API/gateway/browser reviews; not for live probing (sec-authorized-pentest-and-validation).
---

# Web & API Security Auditor (`sec-web-and-api-auditor`)

## Purpose
Verify the security of HTTP/web boundaries, API schemas and authorization models, federated authentication protocols, reverse-proxy/TLS layers, and browser-enforced client-side protections.

## Scope & Invocation Conditions
- **Invoke when:** Reviewing OpenAPI/Swagger, GraphQL schemas/resolvers, gRPC `.proto` services, OAuth 2.0/2.1/OIDC/JWT handlers, Nginx/Envoy/Ingress configs, CORS/CSP/cookie headers, or frontend XSS/CSRF/clickjacking defenses.
- **Non-Use Conditions / Do NOT Use When:** Executing live multi-account BOLA fuzzing or active smuggling probes (`sec-authorized-pentest-and-validation`), auditing cloud IAM/K8s (`sec-cloud-and-container-auditor`), or auditing non-web backend internals (`sec-code-and-appsec-auditor`).

## Required Inputs & Expected Outputs
- **Required Inputs:** API schemas (OpenAPI, GraphQL SDL, `.proto`), routing/middleware code, OAuth/OIDC configs, gateway/proxy configs, and frontend CSP/cookie/CORS configurations.
- **Expected Outputs:** Canonical 13-field findings (`../../references/sec-finding-schema-and-scoring.md`), Endpoint/Resolver Authorization Matrix (BOLA/BOPLA/BFLA), and hardened config patches + negative test specs.

## Execution Workflow
1. **API & Surface Inventory (`API9:2023`):** Compare specs against actual routers/gateways; flag shadow, debug (`/actuator`, GraphiQL, prod Swagger), or legacy version endpoints.
2. **AuthN, Session & Token Audit (`API2:2023`, `ASVS V6/V7/V9/V10`):** Verify OAuth 2.1 / RFC 9700 (PKCE `S256` for all clients, exact `redirect_uri`, no Implicit/ROPC, RFC 9207 `iss` check, DPoP/mTLS or refresh rotation) and JWT verification (explicit `alg` allowlist rejecting `none` and RS256/HS256 confusion, safe `kid`/`jku`, `iss`/`aud`/`exp` validation).
3. **Three-Layer API AuthZ Audit (`API1`/`API3`/`API5:2023`):** Verify object-level ownership, property-level allowlisted DTOs, and function-level deny-by-default. For GraphQL, check nested resolvers, disable both introspection AND field suggestions in prod, and enforce depth/complexity/alias/batching caps (`API4:2023`).
4. **Abuse, SSRF & Third-Party APIs (`API6`/`API7`/`API10:2023`):** Check rate limits, webhook/URL SSRF egress controls, and strict schema validation + timeouts on external API responses.
5. **Gateway, Desync & Client-Side Audit (`ASVS V3/V12`):** Audit proxy framing (`CL.TE`/`TE.CL`/H2 downgrade, Nginx `add_header` inheritance), TLS 1.3 / Mozilla 5.7 ciphers, HSTS, strict CORS (no reflected `Origin` or `null` with credentials), `HttpOnly; Secure; SameSite` + `__Host-` cookies, CSP3 (`'nonce-...' 'strict-dynamic'`), Trusted Types, and SRI.
6. **Handoff & Verification:** Emit two-user BOLA/BFLA and negative schema test specs for `backend-and-api-development` / `tdd`, and dynamic validation candidates to `sec-authorized-pentest-and-validation`.

## Safety Constraints & Escalation
- Passive config, spec, and code auditing only; never send active smuggling probes or GraphQL DoS queries to production or unauthorized hosts.
- Redact bearer tokens, OAuth client secrets, session cookies, and signing keys.
