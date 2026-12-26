# API & Integration Contract: <Service / Bounded Context>

- **Style & Protocol:** REST (HTTP/JSON, OpenAPI 3.1) | gRPC (Protobuf) | GraphQL | SSE | Webhooks
- **Base URL / Versioning:** `/v1/<resource>` | **Auth Scheme:** OAuth 2.1 Bearer JWT / Session Cookie
- **Compatibility Policy:** Additive-only within major version; breaking changes require new version + `Sunset` header.

## 1. Endpoint / Operation Inventory
| Method & Path (or RPC) | Purpose | AuthZ Policy (Object & Function) | Idempotent? | Rate Limit Tier |
| :--- | :--- | :--- | :--- | :--- |
| `POST /v1/<resources>` | Create resource | `tenant_member` + `resource:write` | Yes (`Idempotency-Key`) | 60 req/min/user |
| `GET /v1/<resources>` | Keyset-paginated list | `tenant_member` (scoped to `tenant_id`) | Safe / Cacheable | 300 req/min/user |
| `GET /v1/<resources>/{id}` | Fetch single resource | **BOLA check:** `resource.tenant_id == actor.tenant_id` | Safe (`ETag`) | 300 req/min/user |

## 2. Request & Response Schemas
### `POST /v1/<resources>`
- **Required Headers:** `Authorization: Bearer <token>`, `Idempotency-Key: <uuid>`, `Content-Type: application/json`
- **Request Body:**
```json
{
  "name": "string (1..120 chars)",
  "amount_minor": 1500,
  "currency": "USD"
}
```
- **Success Response (`201 Created`):**
```json
{
  "id": "0195a1b2-...",
  "name": "...",
  "amount_minor": 1500,
  "currency": "USD",
  "status": "pending",
  "created_at": "2026-12-26T00:00:00Z"
}
```

## 3. Standard Error Contract (RFC 9457 `application/problem+json`)
```json
{
  "type": "https://api.example.com/errors/validation-failed",
  "title": "Validation Failed",
  "status": 422,
  "detail": "Field 'amount_minor' must be >= 0.",
  "instance": "/v1/resources#trace=4bf92f3577b34da6",
  "errors": [{ "field": "amount_minor", "code": "min_value" }]
}
```
| Status | Error Type | Retriable? | Trigger Condition |
| :--- | :--- | :--- | :--- |
| `400` / `422` | `validation-failed` | No | Malformed JSON or schema violation |
| `401` / `403` | `unauthorized` / `forbidden` | No | Invalid token or failed BOLA/BFLA check |
| `409` | `conflict` / `idempotency-mismatch` | No | Duplicate unique key or reused Idempotency-Key with different payload |
| `429` | `rate-limited` | Yes | Exceeded quota (includes `Retry-After` header) |

## 4. Webhook / Async Event Specification (If Applicable)
- **Standard Webhooks Headers:** `webhook-id`, `webhook-timestamp`, `webhook-signature` (`v1,<hmac-sha256>` over `{id}.{timestamp}.{raw_body}`).
- **Replay & Verification:** ±5 min tolerance window, constant-time compare, raw-body verification, fast `202` + async queue, idempotent `webhook-id` deduplication.

## 5. Contract Verification Tests
- Schema validation (OpenAPI/Protobuf lint), BOLA cross-tenant 403/404 test, idempotency replay test, RFC 9457 error shape test, and rate-limit `429` test.
