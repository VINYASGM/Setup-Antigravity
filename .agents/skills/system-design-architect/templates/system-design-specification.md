# Implementation-Ready System Design Specification: <Feature / System>

- **Architecture Reference:** `docs/architecture/<system>.md`
- **Governing ADRs:** `ADR-0001`, `ADR-0002`
- **Target Execution Mode:** Single Sequential Agent | Parallel Worktrees (`N` lanes)

## 1. Scope & Non-Goals
- **In Scope:** <Exact deliverables>
- **Explicit Out of Scope (Negative Constraints):** <What must NOT be built or altered>

## 2. Module Boundaries & Directory Ownership Map
| Module / Bounded Context | Root Directory | Exclusive DB Schema / Tables | Public Entrypoint File | Forbidden Imports |
| :--- | :--- | :--- | :--- | :--- |
| `<module_a>` | `src/modules/<module_a>/` | `<schema_a>.*` | `src/modules/<module_a>/public.ts` | Internals of sibling modules |

## 3. Core Data Structures, State Machine & Algorithms
```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> Pending: submit()
  Pending --> Confirmed: confirm()
  Pending --> Failed: reject()
  Confirmed --> [*]
```
- **Invariants:** <Domain rules that must never be violated>
- **Units & Types:** <Money in integer minor units + ISO-4217; UTC ISO-8601 timestamps; bounded batch sizes>

## 4. Contract Index
- **API Contracts:** `docs/specs/api-<domain>.md` (or OpenAPI path)
- **Database Design:** `docs/specs/db-<domain>.md`
- **Component Contracts:** `docs/specs/contract-<module>.md`
- **Domain Events:** `<event.name.v1>` (producer, schema, partition key, idempotency rule)

## 5. Error Handling & Resilience Contract
| Error Class | HTTP / Internal Code | Retriable? | Client / Caller Behavior |
| :--- | :--- | :--- | :--- |
| Validation / Schema | `400` / `422` (RFC 9457) | No | Fix payload; do not retry |
| Auth / Tenant Violation | `401` / `403` | No | Re-authenticate / abort |
| State Conflict / Stale ETag | `409` | Conditional | Reload latest state and rebase |
| Serialization / Rate Limit / Overload | `40001` / `429` / `503` | Yes | Capped exp backoff + full jitter (honor `Retry-After`) |

## 6. Non-Functional Budgets & Fitness Functions
- **Latency / Memory / Payload Caps:** <e.g., p99 <250 ms, max list page 50, max payload 1 MB>
- **Automated CI Checks Required:** <Typecheck, lint, import boundary check, schema diff, unit + integration tests>

## 7. Global Acceptance Criteria
1. <Verifiable end-to-end user or API behavior>
2. <Cross-tenant authorization / security test passing>
3. <Failure-mode / idempotency test passing>
