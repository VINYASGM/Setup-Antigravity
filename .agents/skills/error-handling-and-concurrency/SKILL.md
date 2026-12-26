---
name: error-handling-and-concurrency
description: >-
  Designs fail-closed error handling, structured concurrency, deadlines, cancellation cleanup, backpressure, and idempotent retries. Use for async, worker, or distributed resilience paths; not for HTTP endpoint design (backend-and-api-development).
---

# Error Handling & Structured Concurrency

## 1. Purpose
Eliminate silent failures, fail-open security bugs (OWASP A10:2025), orphaned background tasks, connection leaks, retry storms, and data races by enforcing disciplined error boundaries and structured concurrency.

## 2. Invocation Conditions
- Implementing parallel I/O fan-out, background workers, streaming pipelines, locks/queues, or distributed retries.
- Designing or hardening application-wide error handling, recovery semantics, or graceful shutdown (`SIGTERM`).

## 3. Inputs, Outputs & Prerequisites
- **Required Inputs:** Target workflow/component; concurrency & failure requirements (latency budget, partial-failure policy: fail-fast vs. partial-results, idempotency constraints); detected language/runtime version.
- **Expected Outputs:** Fail-closed error hierarchy/handlers, structured concurrency implementation with bounded deadlines/concurrency, deterministic concurrency & failure tests (including race detector where available).
- **Prerequisites:** Only when runtime concurrency model/shared state is unknown, run `codebase-analysis` (`../codebase-analysis/references/architecture-and-flow-discovery.md`); check `git status --short`. Load `GEMINI.md`, `../../references/security-checklists.md` (A10:2025), and `../../references/verification-commands.md`.

## 4. Execution Procedure
1. **Audit Failure Modes & Classify Errors:** Separate **expected domain/validation errors** (typed/structured values, never retry), **transient infrastructure faults** (timeouts, 429, 503 — retryable ONLY if idempotent), and **programming/invariant defects** (fail fast, log with correlation ID, surface safe generic boundary error).
2. **Enforce Fail-Closed Error Boundaries (OWASP A10:2025):**
   - Never fail open on authentication, authorization, signature, or validation errors.
   - Never swallow exceptions silently (`catch {}` or `except: pass`) or discard child-task errors.
   - Preserve causal error chains (`wrap`/`cause`) in server logs while exposing only sanitized RFC 9457 / canonical client errors with a correlation ID.
   - Guarantee resource cleanup (`try/finally`, `defer`, `using`, `async with`, `Drop`) on every error and cancellation path so state never corrupts partially.
3. **Adopt Structured Concurrency (No Orphan Tasks):**
   - Bind every spawned child task/goroutine/thread to a lexical owner scope that waits for all children to terminate before returning and cancels siblings on failure or parent cancellation:
     - **Python 3.11+:** `async with asyncio.TaskGroup()` + `asyncio.timeout()`; never detached `asyncio.create_task()` without holding strong references and supervision (weak-ref GC can destroy untracked tasks mid-flight). Open shared pools *outside* the `TaskGroup` so pools close only after workers stop.
     - **Go:** `errgroup.WithContext(ctx)` (with `SetLimit(n)` for bounded concurrency); pass `ctx` down and check `ctx.Done()`; never start a goroutine without knowing what stops it and what waits for it.
     - **Java:** `StructuredTaskScope` (with explicit Joiner policy) or strictly bounded `ExecutorService` with lifecycle shutdown; avoid unbounded thread creation.
     - **JS/TS:** Propagate `AbortSignal` (`AbortSignal.timeout()`, `AbortSignal.any()`) to all fetch/timers/listeners; bound fan-out concurrency (`p-limit`/semaphore) rather than unbounded `Promise.all` on large arrays.
     - **Rust:** `tokio::task::JoinSet` / structured scopes with bounded semaphores and cancellation-safe `select!` branches.
4. **Enforce Deadlines, Backpressure & Safe Retries:**
   - Bound every outbound/IPC call with connect + request timeouts clipped to the **remaining end-to-end deadline**.
   - Bound queues, worker pools, and semaphores to prevent memory exhaustion under load.
   - Implement capped exponential backoff + Full/Equal jitter + retry limit/budget ONLY for transient errors on idempotent operations (enforcing idempotency keys on writes).
5. **Verify Concurrency & Failure Paths Deterministically:** Run language race/sanitizer tools (`go test -race ./...`, TSAN, strict async leak detectors), inject simulated timeouts/cancellations/partial failures in tests, and verify zero leaked tasks/connections and clean shutdown.

## 5. Decision-Making Rules
- **IF** a parallel fan-out requires all subtasks to succeed -> use cancel-on-first-error structured scope.
- **IF** partial degradation is desired (e.g., optional recommendations widget) -> isolate the optional call with its own tight deadline and explicit fallback, logging the degraded state rather than swallowing silently.
- **IF** shared mutable state is accessed across threads/coroutines -> prefer message passing/immutable snapshots or atomic DB constraints over hand-rolled multi-lock hierarchies (which invite deadlocks).

## 6. Safety Constraints & Failure Handling
- **Safety Constraints:** Enforce `GEMINI.md`. Never use `sleep()` to "fix" race conditions. Never catch `CancelledError`/`InterruptedException` without re-raising or restoring interrupt state. Delegate Git ops via `../../references/orchestration-routing.md`.
- **Failure Handling:** Cap repair loops at 3 attempts. If a race condition cannot be reproduced deterministically, document the exact interleaving hazard and add stress/sanitizer tests rather than shipping speculative locks.

## 7. Validation & Completion Criteria
- **Validation Criteria:** Race detectors/tests pass cleanly under simulated timeout, cancellation, and failure injection; zero unhandled rejections/orphaned tasks; fail-closed verified on auth/boundary errors.
- **Completion Criteria:** Every concurrent task has a verified owner, bound, deadline, and cleanup path; every failure mode is explicitly handled.

## 8. Reporting Format
Markdown report with a **Concurrency & Resilience Table** (`Operation | Owner Scope | Concurrency Bound | Deadline/Timeout | Cancellation Cleanup | Retry/Idempotency Policy`). Emit the JSON envelope from `../../references/structured-output-schemas.md` only for orchestrated multi-wave handoffs.

## 9. Related Skills & Non-Use Conditions
- **Related Skills:** Composes with `backend-and-api-development`, `database-development`, `security-review`, `regression-and-failure-triage`, and `performance-debugging`.
- **Do NOT Use When:** Diagnosing an unknown crash or race before finding its cause (`debug`).
