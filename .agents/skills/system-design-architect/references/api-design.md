# API & Integration Architecture Reference

Load this reference during Phase 4–5 API design and external integration planning. Once external consumers or parallel teams build against an API, it becomes a Type 1 (hard-to-reverse) contract.

## 1. Protocol Selection Matrix

| Protocol | Transport & Wire Format | Best Fit | Key Trade-Offs & Traps |
| :--- | :--- | :--- | :--- |
| **REST (HTTP/1.1–3)** | JSON over HTTP verbs + status codes | **Default choice:** public/partner APIs, CRUD services, cacheable resources, AI agent tool interfaces. | Over-/under-fetching on nested mobile screens; loses its core advantage if ignoring HTTP caching, idempotency, and status semantics. |
| **GraphQL** | JSON over HTTP POST (or persisted GET) | Multi-client frontends / mobile BFFs fetching varied partial object graphs in one round trip. | Shifts complexity to the server: weakens free HTTP/CDN caching, causes **N+1 DB queries** (needs DataLoader batching), and enables deep-query DoS (needs depth/cost limits or persisted allowlists). Overkill for single-client CRUD. |
| **gRPC** | Binary Protocol Buffers over HTTP/2 | High-throughput internal polyglot service-to-service calls, bidirectional streaming, strict `.proto` codegen. | No native browser support without gRPC-Web proxy; no standard HTTP CDN caching; less human-debuggable than `curl`. |
| **Server-Sent Events (SSE)** | Unidirectional `text/event-stream` over HTTP | **Default for server->client push:** LLM token streaming, live dashboards, notifications, status feeds. | Unidirectional only (pair with standard HTTP POST for upstream commands); use HTTP/2 to avoid browser connection limits. |
| **WebSockets (`wss://`)** | Persistent full-duplex upgraded TCP | Multiplayer collaboration, live chat, real-time bidirectional gaming/trading. | Stateful sockets complicate load balancing, horizontal fan-out (needs Redis pub/sub), and zero-downtime draining; requires custom app-level auth/heartbeats. |
| **Webhooks** | Async HTTP POST callbacks to consumer URL | External event notifications (payments, Git pushes, async job completion). | Must handle retries, out-of-order delivery, forgery, replay attacks, and publisher SSRF risks. |
| **SOAP** | XML + WSDL + WS-Security | Legacy enterprise or regulated financial integrations requiring formal WSDL/WS-* compliance. | Verbose payloads and heavy tooling friction; avoid for greenfield APIs unless mandated by legacy partners. |

## 2. Production REST & Contract Standards

- **Machine-Readable Errors (RFC 9457 `application/problem+json`, obsoleting RFC 7807):** Return `type` (stable URI), `title`, `status`, `detail` (safe, non-leaking), `instance` (request/trace ID), and field-level `errors[]` for validation issues. Never expose stack traces or raw SQL diagnostics.
- **Idempotency Contract:** `GET`, `HEAD`, `PUT`, and `DELETE` are naturally idempotent; every mutating `POST` with side effects (orders, charges, provisioning) must accept an `Idempotency-Key` header, persist key + request hash + response atomically for >=24h, reject mismatched payloads (`409`/`422`), and replay the original response on retry.
- **Pagination & Bounds:** Default to keyset/cursor pagination (`?limit=20&cursor=...`, returning `next_cursor` and `has_more`). Always enforce a strict maximum page size and payload size cap; omit costly exact `total_count` scans on large live tables unless explicitly required.
- **Contract-First Tooling:** Publish **OpenAPI 3.1** (REST), **Protobuf + Buf** (gRPC), or **AsyncAPI 3.0** (events) *before* implementation. Enforce automated schema validation, breaking-change diffs, and consumer-driven contract tests (e.g., Pact) in CI.

## 3. Versioning & Backward Compatibility

- **Additive Evolution:** Adding optional request fields or new response fields is backward-compatible; renaming, deleting, narrowing types, or tightening required constraints is breaking.
- **Versioning Styles:**
  - **URI Major Versioning (`/v1/`, `/v2/`):** Clear, cache-friendly, low operational cost—default for most APIs.
  - **Date-Based Header Versioning (Stripe style, e.g., `API-Version: 2026-10-01`):** Strong fit for mature external developer platforms willing to maintain per-account request/response transformation gateways.
  - **Lifecycle Governance:** Emit `Deprecation` and `Sunset` headers, monitor per-version consumer usage (OWASP API9), and retire legacy versions promptly.

## 4. Webhook Architecture (Standard Webhooks Spec)

Adopt **Standard Webhooks** conventions for sending and receiving:
- **Headers:** `webhook-id` (unique message ID / idempotency key), `webhook-timestamp` (Unix epoch seconds), `webhook-signature` (space-delimited list such as `v1,<base64-hmac>` supporting zero-downtime secret rotation; secrets prefixed `whsec_`, 24–64 random bytes, 32 bytes sound default).
- **Signed Input:** `HMAC-SHA256(secret, "{webhook-id}.{webhook-timestamp}.{raw_body}")`.
- **Consumer Verification Rules:**
  1. Require HTTPS (TLS 1.2/1.3). Compute HMAC over the **exact raw request bytes** prior to JSON parsing.
  2. Compare using constant-time equality (`hmac.compare_digest` / `crypto.timingSafeEqual`). Accept only expected signature version tags (`v1`) to prevent downgrade attacks.
  3. Enforce timestamp freshness (e.g., ±5 minutes) and keep a short replay cache for >=2x tolerance (10 minutes) *plus* persistent `webhook-id` deduplication for durable business state.
  4. Acknowledge `200`/`202` immediately after signature verification and durable enqueueing—never run slow downstream work inline inside the HTTP handler.
- **Publisher Egress Safety (SSRF Defense):** Resolve destination DNS and block loopback, RFC 1918 private, link-local, and cloud metadata IPs (`169.254.169.254`) at connect time; enforce strict timeouts and disable blind redirect following.

## 5. Authentication & External Dependencies

- **OAuth 2.1 (`draft-17` consolidation of OAuth 2.0 best practices):** Enforce Authorization Code + **PKCE (`S256`)** for all user flows, drop Implicit and Resource Owner Password grants, require exact redirect URI matching, forbid bearer tokens in query strings, and use Client Credentials (or mTLS/private-key JWT) for machine-to-machine calls.
- **Token Architecture:** Prefer **HttpOnly/Secure/SameSite opaque session cookies** for same-origin web apps (instant revocation), or an **edge-exchange hybrid** (opaque edge token exchanged at the gateway for short-lived 5–15 min RS256/ES256 JWTs internally). Rotate refresh tokens on use with reuse-detection family revocation.
- **Third-Party API Hygiene (OWASP API10):** Treat every partner response as untrusted input—wrap behind an **Anti-Corruption Layer**, validate strict response schemas, and cap timeouts, retries, and response sizes.
