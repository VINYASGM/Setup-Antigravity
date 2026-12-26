---
name: boundary-debugging
description: >-
  Debugs cross-boundary failures: HTTP/RPC/webhooks (W3C Trace Context), SQL EXPLAIN (ANALYZE, BUFFERS), and SSR/hydration/network issues. Use when faults cross service, DB, or browser boundaries; not for local unit bugs (debug).
---

# Boundary Debugging (API, Database & Frontend)

## 1. Purpose
Pinpoint cross-boundary failures—where serialization, network hops, query planners, database locks, or server-to-client hydration diverge—using boundary-specific instrumentation rather than guesswork.

## 2. Invocation Conditions
- API failures: 4xx/5xx mismatches, CORS/auth failures, broken retries/webhooks, missing trace continuity across microservices.
- Database failures: slow queries, deadlocks, lock-queue stalls, stale stats, N+1 ORM loops, transaction isolation anomalies.
- Frontend failures: SSR/RSC hydration mismatches, stale caches, network waterfalls, state desync, or browser-only DOM/event defects.

## 3. Inputs, Outputs & Prerequisites
- **Required Inputs:** Failing endpoint/query/UI route; exact error/trace/symptom; reproduction context (payload, role, dataset scale, browser/build mode).
- **Expected Outputs:** Boundary-isolated root cause (`EXPLAIN` plan analysis, trace hop breakdown, or SSR-vs-DOM diff), minimal verified fix, and boundary regression test.
- **Prerequisites:** `debug` scientific discipline; `git status --short` checked. Load `GEMINI.md` and `../../references/debugging-and-profiling-matrix.md` (Section 3).

## 4. Execution Procedure
Select the active boundary track(s) verified by symptoms:

### Track A — API & Distributed Boundary
1. **Isolate the Failing Hop:** Capture raw HTTP request/response (status, headers, content-type, body) and trace W3C `traceparent` (`version-trace_id-parent_id-flags`) across gateway, services, and async worker payloads.
2. **Classify Failure Layer:** Distinguish DNS/TLS/proxy/CORS -> auth/token claims -> schema/serialization mismatch -> downstream timeout/retry amplification -> error-envelope distortion.
3. **Reproduce Minimal Wire Request:** Replay via minimal `curl`/contract test; verify against OpenAPI/GraphQL/Protobuf contract; fix root cause and lock with an integration/contract test.

### Track B — Database Boundary
1. **Capture Actual Executed SQL:** Enable ORM/driver SQL logging on the failing request to detect N+1 loops, unintended `SELECT *`, implicit casts, or missing transaction boundaries.
2. **Inspect Query Plan Safely:** Run `EXPLAIN (ANALYZE, BUFFERS)` against production-representative row counts (wrap writes in `BEGIN; ... ROLLBACK;`). Check **estimated vs. actual rows × loops**, `Rows Removed by Filter`, `shared read` vs. `shared hit`, and `temp read/written` spills (`../../references/debugging-and-profiling-matrix.md` Section 3B).
3. **Check Locks & Contention:** For hangs/timeouts, inspect active locks, long-running transactions, missing `lock_timeout`, or inconsistent lock acquisition ordering causing deadlocks.
4. **Verify Fix on Plan & Behavior:** Confirm improved buffer reads / index usage via before-and-after `EXPLAIN (ANALYZE, BUFFERS)` plus integration tests (involving `database-development` if schema/index migrations are required).

### Track C — Frontend & SSR Hydration Boundary
1. **Reproduce Under Production Build:** Test with production build (`build && start`), not dev mode alone, matching timezone, locale, auth state, and feature flags. Test in an extension-free profile to rule out extension DOM injection.
2. **Separate HTML-Layer vs. Reconciler-Layer Mismatch:** Compare raw server HTML (`curl` or JS-disabled view) against live client DOM (`../../references/debugging-and-profiling-matrix.md` Section 3C).
3. **Trace Network/State Waterfall:** Inspect failing/duplicate XHR/fetch requests, cache-invalidation races, or stale closures. Fix deterministically (valid HTML, `useId()`, `useSyncExternalStore` server snapshot, `AbortController` on stale requests) — never mask bugs with blanket `suppressHydrationWarning`.

## 5. Decision-Making Rules
- **IF** `EXPLAIN ANALYZE` shows >10× estimate-vs-actual divergence -> check `ANALYZE <table>` / extended statistics before adding speculative indexes.
- **IF** fix requires a new index or schema change on a live DB -> invoke `database-development` (Expand-Contract + `CREATE INDEX CONCURRENTLY` + `lock_timeout`).
- **IF** issue is pure CPU/memory saturation across the host -> hand off to `performance-debugging`.

## 6. Safety Constraints & Failure Handling
- **Safety Constraints:** Enforce `GEMINI.md`. Never run `EXPLAIN ANALYZE` on mutating SQL without `BEGIN; ... ROLLBACK;` in a non-production/disposable DB. Never flush production caches or expose debug trace/pprof endpoints publicly. Delegate Git ops via `../../references/orchestration-routing.md`.
- **Failure Handling:** Cap repair loops at 3 attempts. If production-scale data or a live browser is unavailable locally, state exact data/environment assumptions and mark scale-dependent verification `UNVERIFIED`.

## 7. Validation & Completion Criteria
- **Validation Criteria:** Before/after boundary evidence (`EXPLAIN` buffers, wire capture, or SSR/DOM diff) confirms defect resolution; boundary regression test passes Red-to-Green.
- **Completion Criteria:** Exact boundary fault is fixed minimally with no masked errors and verified against real protocols/engines where available.

## 8. Reporting Format
Standard Skill Execution Report (`../../references/structured-output-schemas.md`) including **Before vs. After Boundary Evidence** (trace hop / `EXPLAIN (ANALYZE, BUFFERS)` delta / SSR-vs-DOM diff).

## 9. Related Skills & Non-Use Conditions
- **Related Skills:** Extends `debug`; pairs with `backend-and-api-development`, `database-development`, `frontend-ui`, and `performance-debugging`.
- **Do NOT Use When:** Debugging pure in-process logic (`debug`) or compile/dependency conflicts (`build-and-dependency-debugging`).
