# Debugging, Dependency Resolution & Profiling Matrix (Shared Reference)

## 1. Scientific Debugging Model (Cause-Effect Chain)

- **Mistake** (human/agent decision) -> **Defect** (error in source code) -> **Fault / Infection** (invalid intermediate program state) -> **Failure** (observable external malfunction).
- **Mandatory workflow:** Reproduce deterministically -> Minimize failing input/change (`ddmin` / binary reduction, guarding against drift slippage where a different exception replaces the original) -> Observe state & compare passing vs. failing traces -> Form falsifiable hypothesis -> Predict & run discriminating experiment -> Fix the root defect (not the downstream symptom) -> Lock with a Red-to-Green regression test.

## 2. Dependency Conflict Resolution Commands

| Ecosystem | Inspect Resolved Tree / Why Installed | Detect Duplicates / Conflicts | Safe Resolution Order |
| --- | --- | --- | --- |
| **npm** | `npm explain <pkg>` / `npm ls <pkg>` | `ERRESOLVE` bottom-up trace | Align direct ranges -> upgrade incompatible direct parent -> scoped `overrides` (last resort, test thoroughly). Avoid `--legacy-peer-deps` / `--force` as permanent fixes. |
| **pnpm** | `pnpm why <pkg>` | Strict non-hoisted resolution surfaces phantom deps immediately | Declare missing direct deps explicitly; use `pnpm.overrides` only with documented expiry. |
| **Python (`uv`)** | `uv tree --invert --package <pkg>` | PubGrub derivation chain (read bottom-up) | Align `requires-python`/direct specs -> `uv lock --upgrade-package <pkg> --dry-run` -> `constraint-dependencies` (narrow) vs. `override-dependencies` (widen faulty ceiling, must test). |
| **Go (MVS)** | `go list -m all`, `go mod why -m <mod>`, `go mod graph` | MVS picks highest required minimum (never floats silently) | Explicitly `go get <mod>@vX.Y.Z` to raise floor; `go mod tidy`; verify `go.sum` diff. |
| **Rust (Cargo)** | `cargo tree -i <crate>` | `cargo tree -d` (duplicate SemVer-incompatible versions) | Unify parent crate versions to avoid duplicate compile/type-mismatch bugs; check `resolver.incompatible-rust-versions`. |
| **Maven / Gradle** | `mvn dependency:tree -Dincludes=g:a` / `./gradlew dependencyInsight --dependency <name> --configuration runtimeClasspath` | Mediation/highest-version-wins hiding binary incompatibilities | Align BOM/platform constraints; check compile vs. runtime classpath drift; verify with `mvn clean verify` / `./gradlew clean build`. |

## 3. Boundary Debugging Playbooks

### A. Distributed API Debugging (W3C Trace Context)
- Trace header: `traceparent: 00-<32-hex-trace-id>-<16-hex-parent-id>-<2-hex-flags>` + optional `tracestate`.
- Verify trace ID continuity across gateway -> service -> queue/worker payload -> DB; check sampling flag (`01` vs `00`); never propagate secrets/PII in W3C `baggage` or trust external forged trace headers without sanitization.
- Separate transport errors (DNS/TLS/timeout), contract mismatches (schema/content-type/status), authz failures (401/403), and downstream saturation (429/503).

### B. Database Query Debugging (PostgreSQL & SQL)
- Always run `EXPLAIN (ANALYZE, BUFFERS)` against production-representative row counts (wrap `UPDATE`/`DELETE` in `BEGIN; ... ROLLBACK;`). Never compare raw wall-clock ms between laptop and prod; compare **Buffers** (`shared hit`, `shared read`, `temp read/written`) and **rows × loops**.
- Diagnosis table:
  - `Rows Removed by Filter` >> rows returned -> missing/unusable index or non-SARGable predicate.
  - Estimated rows off by >=10× from actual -> stale stats (`ANALYZE <table>`) or correlated columns (`CREATE STATISTICS`).
  - `temp read/written` > 0 -> sort/hash spill exceeding `work_mem`; narrow rows/add ordering index before raising `work_mem`.
  - Inner Nested Loop with thousands of `loops` -> missing join-key index, bad cardinality estimate, or application N+1 query loop.

### C. Frontend & SSR Hydration Debugging
- Separate **HTML-layer mismatch** (invalid HTML nesting like `<div>` inside `<p>`, nested `<a>`/`<button>`, missing `<tbody>`, CDN/middleware HTML mutation) from **Reconciler-layer mismatch** (`Date.now()`, `Math.random()`, locale/timezone formatting, reading `window`/`localStorage` during first render, client-only auth branch).
- Repro with production build (`build && start`), disable JS to inspect raw SSR HTML vs. live DOM, test in extension-free incognito profile, and use `useId()`, `useSyncExternalStore` (with server snapshot), or post-mount `useEffect` instead of masking bugs with `suppressHydrationWarning`.

## 4. Performance Debugging & Profiling (RED -> USE -> Profile)

1. **RED (Service Impact First):** Rate (req/s), Errors (rate/types), Duration (**p50/p95/p99 percentiles**, never averages alone).
2. **USE (Host & Software Resources):** For CPU, memory, disk, network, thread pools, DB pools, and locks check **Errors** -> **Saturation** (queues, contention, wait time) -> **Utilization** (>70–100%).
3. **Profile Targeted Window (Before vs. After):**
   - **Node.js / V8:** `node --cpu-prof`, `node --heap-prof`, Chrome DevTools 3-Snapshot Heap Comparison (`Size Delta` + Dominator Tree/Retainers), `perf_hooks.monitorEventLoopDelay()`, `--max-old-space-size` (~75% container RAM).
   - **Python:** `py-spy`, `cProfile`/`pstats`, `scalene`, `memray run` + `memray flamegraph`, `tracemalloc` snapshots.
   - **Go:** `go tool pprof` (`/debug/pprof/profile`, `heap`, `goroutine`, `mutex`, `block` — **never expose pprof publicly**), `go test -trace`, `benchstat -count=10`.
   - **JVM:** `jcmd <pid> JFR.start`, `async-profiler` (`asprof -d 30 -f flame.html`), `GC.class_histogram`, Eclipse MAT for `.hprof`.
   - **Linux / Off-CPU:** `perf` / `eBPF` CPU & Off-CPU flame graphs (when CPU is low but latency is high, investigate off-CPU blocking: I/O, locks, network, DNS).
