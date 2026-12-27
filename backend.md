# EduCRM Backend Specification (`backend.md`)

Complete technical reference for the **EduCRM Zero-Exfiltration, DPDP-Ready Omnichannel Admissions CRM** backend, tailored for **Option 1 (Zero-Card Free-Tier Deployment: Cloudflare Pages + Render Free Singapore + Neon Free Singapore)** and staged via [backend_to_do.md](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/educmr/backend_to_do.md).

Related project docs: [PRD.md](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/educmr/PRD.md) · [TRD.md](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/educmr/TRD.md) · [Architecture.md](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/educmr/Architecture.md) · [ADR-0011](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/educmr/docs/adr/0011-educrm-architecture.md) · [frontend/README.md](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/educmr/frontend/README.md)

---

## 1. Purpose, Stack & Guardrails

### Strategic Role
The backend is a **modular monolith** enforcing a strict server-side containment boundary: untrusted browser clients **never** receive raw student phone numbers, emails, or government IDs (Aadhaar/PAN/APAAR), **never** hold direct telecom/Meta credentials, and **never** perform bulk PII exports.

### Option 1 Runtime & Hosting Stack (₹0 / No Credit Card)
| Layer | Technology | Hosting Target | Notes |
| :--- | :--- | :--- | :--- |
| **Frontend** | React 19 + TS + Vite 6 + Tailwind v4 | **Cloudflare Pages** | Static SPA (`frontend/dist`), `_redirects`, `_headers`, zero sleep |
| **Edge Proxy** | Cloudflare Pages Functions | `frontend/functions/api/[[path]].ts` | Keeps `/api/*` **same-origin** for `SameSite=Strict` cookies & SSE |
| **Backend API** | Node.js 22 + TypeScript + Fastify 5 + Zod | **Render Free Web Service** (`singapore`) | `plan: free`, `healthCheckPath: /health/live`, 15 min idle sleep |
| **ORM & Migrations** | Drizzle ORM + `drizzle-kit` + `pg` | `backend/src/db/` | `DATABASE_URL` (pooled) for runtime, `DIRECT_URL` (unpooled) for migrations |
| **Database** | PostgreSQL 16 + RLS + anti-tamper trigger | **Neon Free Tier** (`aws-ap-southeast-1` Singapore) | Local dev fallback via [docker-compose.yml](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/educmr/docker-compose.yml) |
| **Auth / Passkeys** | `@simplewebauthn/server` + `HttpOnly` session + CSRF | `backend/src/modules/auth/` | Hardware-bound non-synced passkeys + multi-IP gate + 4h failover |
| **Logging** | Pino (structured JSON, PII/secret redaction) | stdout (Render logs) | Correlated by `requestId` / W3C `traceparent` |
| **Testing** | Vitest + Fastify `.inject()` | `backend/tests/` | Hermetic unit, BOLA/BFLA, hash-chain & zero-PII canary tests |

> **Data Residency Warning (Important)**
> Neon's Free Tier does not currently support AWS Mumbai (`ap-south-1`). Singapore (`aws-ap-southeast-1`) is the closest option and matches Render `singapore`. **Use synthetic/demo data only on Option 1.** Before processing real student PII or running an office-floor pilot, migrate PostgreSQL, compute, and storage to an India region to satisfy DPDP Act / Rules 2025 and CERT-In 180-day India log residency.

---

## 2. System Architecture & Component Parity

```mermaid
flowchart TD
    USER["user_browser: Office Browser / Mobile Walk-In QR"]
    CFP["cf_pages: Cloudflare Pages Static SPA"]
    CFF["cf_fn: Pages Function Proxy (/api/*)"]
    API["be_api: Fastify 5 HTTP API & SSE (Render Singapore)"]
    GATE["be_gate: Zero-Trust Gate (WebAuthn, IP, CSRF, RBAC)"]
    MASK["be_mask: AES-256-GCM Vault, Blind HMAC & Masker"]
    LEADS["be_leads: Leads, Dedupe, Allocation & Walk-In"]
    COMM["be_comm: Timeline, WA/DLT Guardrails & Calls"]
    DPDP["be_dpdp: Consent Ledger, Suppression & Rule 8(3)"]
    AUDIT["be_audit: Hash-Chained Audit Log & Lite UEBA"]
    ADAPT["be_adapt: Pluggable 7-Channel Adapters (Mock Default)"]
    STORE["be_store: Ephemeral Sandbox Media/Doc Adapter"]
    JOBS["be_jobs: Idempotent Catch-Up Job Runner"]
    NEON[("db_neon: Neon PostgreSQL 16 (RLS + PII Vault)")]

    USER --> CFP
    USER --> CFF
    CFF --> API
    API --> GATE
    GATE --> MASK
    GATE --> AUDIT
    MASK --> LEADS
    MASK --> COMM
    MASK --> DPDP
    LEADS --> AUDIT
    COMM --> AUDIT
    DPDP --> AUDIT
    COMM --> ADAPT
    COMM --> STORE
    LEADS --> NEON
    COMM --> NEON
    DPDP --> NEON
    AUDIT --> NEON
    JOBS --> LEADS
    JOBS --> COMM
    JOBS --> DPDP
    JOBS --> AUDIT
```

### Component Inventory
| ID | Path | Responsibility |
| :--- | :--- | :--- |
| `user_browser` | End-user device | Office desktop (`1280×720+`) or Walk-In QR phone (`320–390 px`). Receives only masked DTOs. |
| `cf_pages` | `frontend/dist/`, `frontend/public/{_redirects,_headers}` | Serves built React SPA with deep-link rewrite and hardened HTTP headers. |
| `cf_fn` | `frontend/functions/api/[[path]].ts` | Same-origin reverse proxy forwarding `/api/*` (cookies + SSE streams) to `BACKEND_ORIGIN`. |
| `be_api` | `backend/src/server.ts`, `backend/src/app.ts` | Fastify server bootstrap, plugins, `trustProxy: true`, OpenAPI contract, graceful `SIGTERM`. |
| `be_gate` | `backend/src/modules/auth/`, `backend/src/plugins/{authContext,csrf}.ts` | Session verification, CSRF check, WebAuthn, CIDR IP allowlist, 4h failover pass, RBAC/BOLA/BFLA, offboarding. |
| `be_mask` | `backend/src/lib/{crypto,masking}.ts` | Encrypts/decrypts `pii_vault`, computes HMAC blind indexes, produces masked strings & `tok_*` identifiers. |
| `be_leads` | `backend/src/modules/{leads,walkin,calendar,analytics}/` | Multi-source webhooks, dedupe, allocation, Blind Add Alt #, pipeline stages, QR intake, analytics. |
| `be_comm` | `backend/src/modules/{messaging,templates,stream}/` | Unified 7-channel timeline, WA 24h CSW + burst coalescer, DLT SMS checks, WebRTC call control, SSE stream. |
| `be_dpdp` | `backend/src/modules/dpdp/` | Multilingual Rule 3 notices, granular consents, cross-channel opt-out, 3-state Rule 8(3) lifecycle, suppression. |
| `be_audit` | `backend/src/modules/audit/` | SHA-256 hash-chained append-only audit log, fail-closed sensitive-read guard, Lite UEBA velocity alerts. |
| `be_adapt` | `backend/src/adapters/{types,registry}.ts`, `mock/`, `live/` | Uniform adapter interface across all 7 channels (`mock` default; `live` deferred). |
| `be_store` | `backend/src/adapters/storage/` | Deterministic synthetic media/doc streams surviving Render ephemeral restarts. |
| `be_jobs` | `backend/src/jobs/`, `backend/src/modules/jobs/routes.ts` | Catch-up sweeps run on wake/boot + protected admin endpoint (Render-sleep safe). |
| `db_neon` | `backend/src/db/`, `docker-compose.yml` | PostgreSQL 16 with RLS (`SET LOCAL`), separate `pii_vault`, immutable `audit_log` trigger. |

---

## 3. Complete Folder & File Map (119 Files in `backend/` + Hosting Files)

*(Currently initialized as empty 0-byte scaffolds ready to be populated stage-by-stage per [backend_to_do.md](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/educmr/backend_to_do.md).)*

### Repo Root & Frontend Additions (Option 1)
| File | Purpose |
| :--- | :--- |
| `render.yaml` | Render Blueprint for `educrm-api` (Node 22, `region: singapore`, `plan: free`, `healthCheckPath: /health/live`). |
| `docker-compose.yml` | Optional local PostgreSQL 16 (`127.0.0.1:5432`) for offline development & tests. |
| `docs/deploy-option1.md` | Step-by-step zero-card deployment runbook (Neon → Render → Cloudflare Pages). |
| `frontend/public/_redirects` | SPA fallback `/* /index.html 200` for React Router deep links. |
| `frontend/public/_headers` | Security headers (CSP, `DENY` framing, `nosniff`, `no-referrer`) + immutable asset caching. |
| `frontend/functions/api/[[path]].ts` | Same-origin `/api/*` + SSE proxy from Cloudflare Pages to Render backend. |
| `frontend/src/services/apiClient.ts` | Typed live API client implementing `EduCrmAdapters` with CSRF, `Idempotency-Key`, & Render cold-start banner callback. |

### `backend/` Root & Contracts
| File | Purpose |
| :--- | :--- |
| `backend/package.json` | Dependencies and scripts (`dev`, `build`, `start`, `typecheck`, `db:generate`, `db:migrate`, `db:seed`, `test`). |
| `backend/tsconfig.json` | Strict TypeScript config emitting ES modules to `dist/`. |
| `backend/drizzle.config.ts` | Drizzle Kit config targeting `src/db/schema/index.ts` and `src/db/migrations/` (prefers `DIRECT_URL`). |
| `backend/.env.example` | Documented environment template (placeholders only, never real secrets). |
| `backend/README.md` | Quick local setup and script reference for the backend package. |
| `backend/contracts/openapi.yaml` | OpenAPI 3.1 contract defining every endpoint, schema, auth requirement, and RFC 9457 error. |

### `backend/src/` Entry, Config & Types
| File | Purpose |
| :--- | :--- |
| `src/server.ts` | Binds `0.0.0.0:${PORT}`, runs startup catch-up jobs, handles graceful `SIGTERM`. |
| `src/app.ts` | Constructs Fastify instance (plugins, error handler, routes) for server & `.inject()` tests. |
| `src/config/env.ts` | Startup Zod env validation; fails closed on unsafe production flags. |
| `src/types/identity.ts` | Branded zero-exfiltration types (`OpaqueLeadToken`, `MaskedPhone`, `MaskedEmail`, `MaskedGovtId`, `UserRole`, `SessionPosture`). |
| `src/types/domain.ts` | Shared domain enums/DTO types aligned with `frontend/src/types/domain.ts`. |
| `src/types/fastify.d.ts` | Augments `FastifyRequest` with `auth` session context, `requestId`, and tenant metadata. |

### `backend/src/lib/` Core Utilities
| File | Purpose |
| :--- | :--- |
| `lib/crypto.ts` | AES-256-GCM encrypt/decrypt (`iv:tag:ciphertext` + `keyVersion`), HMAC-SHA256 blind index, CSPRNG `tok_*` tokens. |
| `lib/masking.ts` | Server-side formatters (`+91 ••••••4821`, `a•••@gmail.com`, `APAAR ••••-••92`) + canary check helper. |
| `lib/errors.ts` | RFC 9457 `application/problem+json` builder (`type`, `title`, `status`, `detail`, `instance`, `errors[]`). |
| `lib/httpClient.ts` | Outbound HTTP helper with connect/request timeouts and bounded jittered retries (idempotent only). |
| `lib/pagination.ts` | Cursor encoder/decoder enforcing hard `limit <= 50` cap. |
| `lib/idempotency.ts` | DB-backed `Idempotency-Key` guard for non-idempotent POST writes & webhooks (24h TTL). |
| `lib/smsGuardrails.ts` | GSM-7 vs. Unicode SMS segmentation counter, DLT `#url#`/`#cbn#` checker, IST calling-hour window check. |
| `lib/logger.ts` | Pino logger factory redacting cookies, auth headers, encryption keys, and PII fields. |

### `backend/src/db/` Database Layer (Neon + Local Postgres)
| File | Purpose |
| :--- | :--- |
| `db/neonClient.ts` | `pg.Pool` tuned for Neon free tier (`max: 5`, `15 s` connect timeout) + `withTenantTx` using `SET LOCAL` (`is_local = true`). |
| `db/migrate.ts` | Idempotent migration runner for Render `startCommand` (uses unpooled `DIRECT_URL` if provided). |
| `db/rls.sql` | PostgreSQL Row-Level Security policies per `tenant_id` + `audit_log` trigger blocking `UPDATE`/`DELETE`. |
| `db/seed.ts` | Idempotent synthetic demo seed mirroring `frontend/src/services/mock/fixtures.ts`. |
| `db/migrations/.gitkeep` | Generated Drizzle SQL migrations folder. |
| `db/schema/index.ts` | Barrel exporting all 20 schema modules (22 tables) for Drizzle Kit. |
| `db/schema/tenants.ts` | `tenants` — region, `office_ip_cidrs[]`, calling hours, SLA configs. |
| `db/schema/users.ts` | `users` — role, pod, workstation label, active status, buddy user, capacity cap. |
| `db/schema/devices.ts` | `devices` — WebAuthn credential ID, CBOR public key, counter, status (`active\|revoked`). |
| `db/schema/sessions.ts` | `sessions` — hashed token, device link, masked IP, posture state, CSRF hash, expiry/revocation. |
| `db/schema/failoverPasses.ts` | `failover_passes` — 4h dual-approved Emergency Failover Pass lifecycle. |
| `db/schema/piiVault.ts` | `pii_vault` — **isolated** table holding AES-256-GCM raw phone/email/govt ID + blind HMAC + `last4_hint` + `purged_at`. |
| `db/schema/households.ts` | `households` — groups sibling/parent/student leads without duplicating raw contacts. |
| `db/schema/leads.ts` | `leads` — masked display fields, opaque `token`, stage, owner, SLA, WA CSW expiry, `lifecycle_state`, optimistic `version`. |
| `db/schema/attributions.ts` | `lead_attributions` — multi-touch source/campaign/spend records for CPA funnels. |
| `db/schema/consent.ts` | `consent_records` — append-only granular consents (`enquiry`, `promo`, `recording`, `is_minor`, `opted_out`, `notice_version`). |
| `db/schema/dpdpLedger.ts` | `dpdp_ledger` — statutory DSR tracking (90d SLA) & Rule 8(3) purge timer (+366d). |
| `db/schema/suppression.ts` | `suppression_blocklist` — unique `(tenant_id, blind_hash)` blocking erased/opted-out zombie re-imports. |
| `db/schema/channelEvents.ts` | `channel_events` — unified chronological timeline across all 7 channels + internal notes + media keys. |
| `db/schema/templates.ts` | `wa_templates` (with 75-day `last_used_at` decay tracking) & `dlt_templates`. |
| `db/schema/docsAndKnowledge.ts` | `doc_checklist` & approved UGC-DEB/NAAC/fee `knowledge_snippets`. |
| `db/schema/calendar.ts` | `calendar_slots` — callbacks, video demos, walk-in slots. |
| `db/schema/auditLog.ts` | `audit_log` — append-only hash-chained (`seq`, `prev_hash`, `entry_hash`) immutable record. |
| `db/schema/uebaAlerts.ts` | `ueba_alerts` — view-velocity scraping alerts & freeze status. |
| `db/schema/idempotencyKeys.ts` | `idempotency_keys` — deduplicated POST/webhook response store (24h TTL). |
| `db/schema/offlineFairBatches.ts` | `offline_fair_batches` — Walk-In QR offline fair write-only sync tracking. |

### `backend/src/plugins/`
| File | Purpose |
| :--- | :--- |
| `plugins/securityHeaders.ts` | `@fastify/helmet`, strict CORS, `@fastify/rate-limit`, body limit (`1 MB`), `trustProxy: true`. |
| `plugins/authContext.ts` | Resolves `HttpOnly` session cookie, verifies non-revoked session & active device, populates `req.auth`. |
| `plugins/csrf.ts` | Constant-time `X-CSRF-Token` verification on cookie-authenticated `POST`/`PUT`/`PATCH`/`DELETE`. |
| `plugins/rlsContext.ts` | Helper binding `app.tenant_id`, `app.user_id`, and `app.role` via `SET LOCAL` inside each DB transaction. |
| `plugins/errorHandler.ts` | Translates Zod, Fastify, DB, and domain errors into RFC 9457 JSON without internal leaks. |

### `backend/src/modules/` Domain Modules
- **`health/`**: `routes.ts` — `GET /health/live` (no DB hit) and `GET /health/ready` (DB check).
- **`auth/`**: `routes.ts`, `webauthn.ts`, `ipGate.ts`, `rbac.ts`, `failoverService.ts`, `offboardService.ts`, `schemas.ts` — WebAuthn enrollment/login, CIDR check, RBAC/BOLA/BFLA, 4h failover, atomic offboard kill-switch, guarded demo-role switch.
- **`audit/`**: `routes.ts`, `auditService.ts`, `uebaService.ts`, `schemas.ts` — serialized SHA-256 hash chain, fail-closed read guard, chain verifier, 5-min velocity UEBA detector, 1-click session freeze.
- **`leads/`**: `routes.ts`, `leadService.ts`, `dedupeService.ts`, `allocationService.ts`, `webhookRoutes.ts`, `schemas.ts` — queue/search/filter, blind alt contact, stage transitions w/ optimistic `version`, reassignment, export `403` block, HMAC webhook capture + dedupe + weighted round-robin.
- **`messaging/`**: `routes.ts`, `messagingService.ts`, `waCoalescer.ts`, `callService.ts`, `mediaRoutes.ts`, `webhookRoutes.ts`, `schemas.ts` — timeline, WA 24h CSW gate, 15–30s reply coalescer, TRAI DLT checks, internal-note isolation, WebRTC mock calls, 2-click disposition + `10 s` Undo, inline watermarked doc/audio proxy.
- **`dpdp/`**: `routes.ts`, `dpdpService.ts`, `suppressionService.ts`, `schemas.ts` — Rule 3 multilingual notices, 1-click cross-channel opt-out sync, Rule 8(3) erasure → `Quarantined` → Day-366 purge.
- **`walkin/`**: `routes.ts`, `walkinService.ts`, `schemas.ts` — rate-limited kiosk intake (non-oracle masked ack) + offline fair batch sync.
- **`calendar/`**: `routes.ts`, `calendarService.ts`, `schemas.ts` — scheduled callbacks/demos/walk-ins + leave buddy-coverage toggle.
- **`analytics/`**: `routes.ts`, `analyticsService.ts`, `schemas.ts` — Pod Pulse, Source-to-Enrolment CPA funnel aggregates, 24h/48h Stuck-Lead Radar.
- **`templates/`**: `routes.ts`, `templateService.ts` — WA templates (with `>=75` day decay alert) & DLT templates.
- **`stream/`**: `routes.ts`, `eventBus.ts` — tenant/role/user-scoped SSE live feed (25 s heartbeat).
- **`jobs/`**: `routes.ts` — `POST /api/v1/admin/jobs/run` (`manager`/`dpo`) to trigger catch-up sweeps after Render sleep.

### `backend/src/adapters/`
- `types.ts`, `registry.ts` — common `ChannelAdapter` interface & factory switching on `CHANNEL_MODE`.
- `mock/` — `voiceMock.ts`, `whatsappMock.ts`, `smsMock.ts`, `emailMock.ts`, `webChatMock.ts`, `videoMock.ts`, `walkInMock.ts`.
- `storage/` — `storageTypes.ts`, `ephemeralSandboxStorage.ts` (deterministic synthetic media/PDF responses — zero reliance on Render local disk).
- `live/README.md` — integration guide for future Plivo / Meta Cloud API / DLT SMS / SES adapters.

### `backend/src/jobs/`
- `catchUpScheduler.ts` — runs idempotent sweeps on server boot/wake + optional intervals.
- `slaSweep.ts` — flags SLA breaches past `sla_due_at`.
- `stuckLeadSweep.ts` — identifies 24h/48h untouched active leads.
- `waCoalescerFlush.ts` — dispatches buffered rapid WA replies after 15–30 s coalesce window.
- `failoverExpiry.ts` — transitions expired 4h Emergency Failover Passes to `expired`.
- `dpdpPurge.ts` — shreds `pii_vault.ciphertext` where `purge_due_at <= now()` and marks `Purged`.

### `backend/tests/`
- `crypto.test.ts`, `masking.test.ts`, `smsAndWaGuardrails.test.ts`, `allocation.test.ts`, `auditHashChain.test.ts`, `api.integration.test.ts`, `piiLeak.test.ts`.

---

## 4. Security & Zero-Exfiltration Model

1. **Structural PII Separation**: Raw contact data lives **only** inside `pii_vault`, encrypted with AES-256-GCM (`PII_ENCRYPTION_KEY` + `keyVersion`). List/search endpoints never join `pii_vault`.
2. **Deterministic Blind Indexing**: `HMAC-SHA256(BLIND_INDEX_HMAC_KEY, normalizedValue)` enables exact-match dedupe and Rule 8(3) suppression without storing plaintext or leaking searchable digits.
3. **Opaque Lead Tokens (`tok_*`)**: All URLs, channel actions, and audit summaries reference opaque random tokens — never DB auto-increment IDs or phone numbers.
4. **Role Matrix (BOLA + BFLA)**:
   - `counsellor`: assigned leads only (`owner_id = user.id` or active buddy coverage). Cross-lead access returns `404` (anti-enumeration).
   - `team_lead`: own pod leads + pulse + QA/listen/whisper/barge + reassignment.
   - `manager`: org analytics, device registry, failover approval, atomic offboard — **no raw PII vault read**.
   - `dpo`: read-only audit explorer, hash-chain verification, DPDP ledger, Rule 8(3) quarantine/purge, UEBA session freeze.
5. **Hard Export Block**: `/api/v1/leads/export` always returns `403` and appends `EXPORT_DENIED` to `audit_log` for `counsellor`, `team_lead`, and single `manager`.
6. **Same-Origin Session Isolation**: Cloudflare Pages Function proxies `/api/*`, allowing `HttpOnly; Secure; SameSite=Strict` cookies + `X-CSRF-Token` header on all mutations. Logout/offboard hard-revokes session rows immediately.
7. **Append-Only Hash-Chained Audit Log**: Each entry computes `SHA256(prev_hash || canonical_json(entry))` under a per-tenant `FOR UPDATE` chain lock. A PostgreSQL trigger rejects any `UPDATE` or `DELETE` on `audit_log`. High-security reads (`doc preview`, `audio play`) **fail closed (`503`)** if the audit write fails.
8. **OWASP API Top 10:2023 Coverage**:
   - API1 (BOLA): tenant + owner/pod scoping returning `404`.
   - API3 (BOPLA): Zod input allowlists + masked DTO serializers.
   - API4 (Resource Limits): rate limits, `1 MB` body cap, `limit <= 50` cursor pagination, outbound timeouts.
   - API5 (BFLA): per-route role guard + export block.
   - API10 (3P Integrations): constant-time HMAC webhook checks (`timingSafeEqual`) + sandboxed mocks.

---

## 5. Neon Serverless & Render Free-Tier Design Rules

- **Pooled vs. Direct Connections**:
  - Runtime queries use `DATABASE_URL` (Neon pooler) inside `withTenantTx` with **`SELECT set_config('app.tenant_id', $1, true)`** (transaction-local `SET LOCAL` — never session-level `SET`).
  - `db/migrate.ts` uses `DIRECT_URL` (unpooled) when present, falling back to `DATABASE_URL`.
- **Health Endpoint Separation**:
  - `GET /health/live` never hits Postgres (prevents Render health checks from constantly waking Neon).
  - `GET /health/ready` runs `SELECT 1` with a bounded timeout.
- **Cold-Start Handling**:
  - Neon wakes in ~1–2 s (`connectionTimeoutMillis: 15_000` in `neonClient.ts`).
  - Render wakes in ~50–60 s after 15 min idle; `frontend/src/services/apiClient.ts` uses a `75 s` initial wake timeout and triggers a `"Waking up demo server…"` UI state.
- **Ephemeral Filesystem Safety**:
  - Render wipes local disk on restarts/deploys. `ephemeralSandboxStorage.ts` serves deterministic in-memory audio/doc previews rather than assuming local disk persistence.
- **Sleep-Safe Jobs**:
  - Timers pause while Render sleeps, so every job in `src/jobs/` is **idempotent** and runs as a catch-up sweep on boot + via `POST /api/v1/admin/jobs/run`.

---

## 6. Key API Surface Summary

| Group | Endpoints | Auth / Key Behavior |
| :--- | :--- | :--- |
| **Health** | `GET /health/live`, `GET /health/ready` | Public; minimal status only |
| **Auth** | `GET /api/v1/auth/session`, `POST /webauthn/{register,login}/{options,verify}`, `POST /logout`, `POST /demo-role` | IP gate + passkey; `/demo-role` disabled unless `DEMO_MODE=true` |
| **Leads** | `GET /api/v1/leads`, `GET /:token`, `PATCH /:token/stage`, `POST /:token/alternate-contacts`, `POST /:token/reassign`, `GET/POST /export` | Cursor cap `<= 50`, optimistic `version`, blind alt #, export always `403` |
| **Messaging** | `GET /api/v1/leads/:token/events`, `POST /:token/messages`, `POST /:token/calls/{start,end}`, `POST/DELETE /:token/dispositions`, `GET /:token/docs/:docId/preview`, `GET /:token/events/:eventId/audio` | `Idempotency-Key`, WA 24h CSW (`422`), DLT window (`422`), opt-out (`409`), inline `no-store` media |
| **Walk-In & Webhooks** | `POST /api/v1/walk-in`, `POST /walk-in/batch`, `POST /webhooks/leads/:source`, `POST /webhooks/channels/:provider` | Non-oracle kiosk ack; constant-time HMAC signature check |
| **DPDP** | `POST /api/v1/leads/:token/consent/opt-out`, `GET /api/v1/security/dpdp`, `POST /requests/:token/erasure` | Cross-channel sync, suppression hash, 3-state Rule 8(3) |
| **Security & Admin** | `GET /api/v1/security/audit`, `GET /audit/verify`, `GET/POST /devices`, `POST /failover/{request,approve,end}`, `GET/POST /ueba`, `POST /admin/users/:id/offboard`, `POST /admin/jobs/run` | Role-gated (`manager`/`dpo`), hash-chain verify, atomic offboard |
| **Ops** | `GET/POST /api/v1/calendar`, `GET /api/v1/analytics/{pulse,cpa,stuck}`, `GET /api/v1/templates/{whatsapp,dlt}`, `GET /api/v1/stream` | Aggregates only (zero PII); SSE heartbeat every 25 s |

All error responses use **RFC 9457 (`application/problem+json`)**.

---

## 7. Environment Variables (`backend/.env.example`)

| Variable | Secret? | Default / Example | Description |
| :--- | :---: | :--- | :--- |
| `NODE_ENV` | No | `development` / `production` | Controls strict prod guards & cookie `Secure` flag |
| `PORT` | No | `4000` (Render sets `10000`) | HTTP listen port on `0.0.0.0` |
| `DATABASE_URL` | **Yes** | `postgresql://...?sslmode=require` | Neon pooled runtime connection string |
| `DIRECT_URL` | **Yes** | `postgresql://...?sslmode=require` | Neon unpooled connection string for `migrate.ts` |
| `PII_ENCRYPTION_KEY` | **Yes** | 32-byte base64 | AES-256-GCM key for `pii_vault` |
| `BLIND_INDEX_HMAC_KEY` | **Yes** | 32-byte base64 | HMAC-SHA256 key for dedupe & suppression hashes |
| `SESSION_SECRET` | **Yes** | 32+ byte random string | Session/CSRF signing secret |
| `DEFAULT_TENANT_ID` | No | UUID | Default demo tenant |
| `CHANNEL_MODE` | No | `mock` | `mock` (zero-cost sandbox) or `live` (future) |
| `DEMO_MODE` | No | `true` (Option 1 demo) | Enables synthetic demo banner + gated role switching |
| `ALLOW_DEMO_ROLE_SWITCH` | No | `true` (demo only) | **Hard-fails startup** if `true` when `DEMO_MODE=false && NODE_ENV=production` |
| `OFFICE_IP_ALLOWLIST` | No | `0.0.0.0/0` (demo) | Comma-separated office egress CIDRs |
| `CORS_ORIGIN` | No | `https://<app>.pages.dev` | Strict allowed frontend origin |
| `WEBAUTHN_RP_ID` | No | `<app>.pages.dev` | Relying party ID matching frontend domain |
| `WEBAUTHN_ORIGIN` | No | `https://<app>.pages.dev` | Expected WebAuthn ceremony origin |
| `TRAI_CALL_WINDOW_START` / `_END` | No | `09:00` / `21:00` | IST calling-hour enforcement window |
| `WEBHOOK_SIGNING_SECRET` | **Yes** | Random hex string | Constant-time HMAC verification for inbound webhooks |

On **Cloudflare Pages** (frontend): set `BACKEND_ORIGIN=https://<service>.onrender.com` (for the Pages Function proxy) and `VITE_API_MODE=live` (build-time switch keeping mock mode available when unset).

---

## 8. Building & Verifying Step by Step

Execute in small, independently testable packets using **[backend_to_do.md](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/educmr/backend_to_do.md)**:
- **Stages 0–2**: Branch setup, scaffold, pure security libs (`crypto`, `masking`, `errors`, `smsGuardrails`), bootable Fastify server + `/health/live`.
- **Stages 3–4**: Neon/Postgres schema + RLS + `audit_log` trigger + seed → Zero-Trust Auth, IP gate, CSRF, RBAC, hash-chained audit & UEBA.
- **Stages 5–7**: Leads/dedupe/allocation/export-block/Walk-In → 7-channel mock adapters & messaging guardrails → DPDP Rule 8(3), calendar, analytics, SSE & catch-up jobs.
- **Stages 8–10**: Security & zero-PII canary integration tests → Cloudflare Pages proxy + `apiClient.ts` → Live Option 1 deploy + ADR-0012 & doc sync.

### Key Verification Commands
```powershell
# Backend
cd backend; npm run typecheck; npm run build; npm test
cd backend; npm run db:migrate; npm run db:seed

# Frontend
cd frontend; npm run typecheck; npm test; npm run build; npm run lint:ui

# Workspace governance gates (repo root)
npm test
npm run audit:skills
python .agents/skills/system-design-architect/scripts/validate_architecture.py adrs docs/adr
npm run graphify -- --output .antigravity/graph.json --obsidian docs/architecture
```
