---
name: backend-and-api-development
description: >-
  Designs and implements backend services, REST/GraphQL/gRPC/event APIs, RFC 9457 errors, authz, pagination, and resilient external clients. Use for server endpoints or integrations; not for DB migrations or frontend UI.
---

# Backend, API, and Integration Development

## 1. Purpose
Implement reliable, secure, backward-compatible backend services, APIs, and external integrations with explicit contracts, standardized error envelopes, bounded resource consumption, and safe retry/idempotency semantics.

## 2. Invocation Conditions
- Creating or modifying HTTP/REST, GraphQL, gRPC, webhook, or async event endpoints.
- Building backend domain services or integrating external third-party APIs/SDKs.

## 3. Inputs, Outputs & Prerequisites
- **Required Inputs:** Endpoint/service/integration specification; authz/caller roles; backward-compatibility constraints; external provider docs/contracts (if integrating).
- **Expected Outputs:** Updated API contract (OpenAPI 3.1/3.2, GraphQL SDL, `.proto`, or AsyncAPI 3.0 where used), handler/service/adapter implementation, RFC 9457 error mapping, contract/integration tests, and verification results.
- **Prerequisites:** Only when API routing/auth boundaries are unknown, run `codebase-analysis` (`../codebase-analysis/references/architecture-and-flow-discovery.md`); check `git status --short`. Load `GEMINI.md`, `../../references/security-checklists.md`, and `../../references/verification-commands.md`.

## 4. Execution Procedure
1. **Inspect Existing API & Service Patterns:** Identify router/controller structure, middleware order (auth, authz, rate limit, validation, tracing), DTO/serializer patterns, and existing error format.
2. **Define or Evolve the Contract First:** Update OpenAPI/GraphQL/Protobuf/AsyncAPI schema before coding when contract files exist. Check backward compatibility (`oasdiff breaking`, `buf breaking`, GraphQL Inspector): never narrow requests, widen responses unexpectedly, or drop fields without a deprecation cycle.
3. **Enforce Security & Input Boundaries (OWASP API Top 10:2023):**
   - Validate and coerce all untrusted inputs at the boundary using allowlisted DTOs (preventing mass assignment / BOPLA).
   - Enforce server-side authentication and **both object-level (BOLA) and function-level (BFLA)** authorization on every operation.
   - Bound all collections and payloads: enforce pagination caps (prefer cursor pagination for large/changing datasets), max body sizes, and query depth/rate limits (API4).
4. **Standardize Error Responses (RFC 9457):** Return consistent error envelopes (`application/problem+json` with `type`, `title`, `status` matching HTTP status, `detail`, opaque `instance`/request ID, and structured `errors` extension for validation fields) unless the repo uses an established canonical error format. Never leak raw exception messages, SQL errors, or stack traces to callers; log full causes server-side correlated by request/trace ID.
5. **Harden Outbound Integrations & Webhooks (API10 / Resilience):**
   - Set explicit **connect and request timeouts** bounded by caller deadline; use capped exponential backoff with **Full or Equal jitter** ONLY for transient failures (5xx/429/network) and idempotent calls.
   - Require `Idempotency-Key` support on non-idempotent writes and incoming webhooks; verify webhook signatures in constant time; validate/sanitize every third-party response as untrusted input; guard outbound URLs against SSRF.
   - Propagate W3C `traceparent` headers across internal hops (never leak internal baggage to untrusted third parties).
6. **Verify Contract & Behavior:** Run build, typecheck, contract breaking checks (`oasdiff`/`buf`), unit tests, and hermetic API integration tests (including 400/401/403/404/409/429/5xx paths and cross-user BOLA denial tests).

## 5. Decision-Making Rules
- **IF** changing a public response field name or type -> expand additively (emit both old and new fields, mark old `deprecated: true`) rather than breaking live consumers.
- **IF** an operation takes >5 s or calls flaky downstream systems -> decouple into async job/queue + transactional outbox + status polling/webhook instead of holding HTTP threads.
- **IF** third-party integration lacks an official sandbox -> build an adapter port behind an interface with contract-derived wire fixtures/WireMock/MSW for deterministic tests.

## 6. Safety Constraints & Failure Handling
- **Safety Constraints:** Enforce `GEMINI.md`. Never disable TLS verification, never trust client-supplied user/tenant IDs over authenticated claims, and never retry non-idempotent POST writes without idempotency keys. Delegate Git ops via `../../references/orchestration-routing.md`.
- **Failure Handling:** Cap repair loops at 3 failed attempts. If a breaking contract change is unavoidable, stop and require explicit user approval plus a deprecation/versioning plan.

## 7. Validation & Completion Criteria
- **Validation Criteria:** Contract linters/breaking-change checks pass; build/lint/tests pass including negative authz (BOLA/BFLA) and malformed-input tests.
- **Completion Criteria:** Service/API matches spec, error envelopes never leak internals, outbound calls are timeout-bounded, and diff is minimal.

## 8. Reporting Format
Markdown report with API Contract Delta Table (`Endpoint/Event | Change | Breaking? | Authz Check | Error/Idempotency Handling`). Emit the JSON envelope from `../../references/structured-output-schemas.md` only for orchestrated multi-wave handoffs.

## 9. Related Skills & Non-Use Conditions
- **Related Skills:** Works alongside `database-development`, `error-handling-and-concurrency`, `security-review`, `testing-strategy`, and `documentation`.
- **Do NOT Use When:** Implementing UI components (`frontend-ui`) or writing DB schema migrations (`database-development`).
