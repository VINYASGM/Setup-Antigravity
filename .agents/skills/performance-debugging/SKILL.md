---
name: performance-debugging
description: >-
  Isolates latency spikes, CPU/off-CPU blocking, lock contention, and memory leaks via RED/USE, flame graphs, and heap diffs. Use for backend/system bottlenecks; use ui-performance for frontend CWV.
---

# Performance Debugging & Bottleneck Isolation

## 1. Purpose
Prove *where time, CPU, I/O, or memory actually goes* using measured telemetry and profiling (RED -> USE -> Flame Graphs / Heap Diffs) so engineering effort fixes real bottlenecks rather than tuning guesses.

## 2. Invocation Conditions
- High p95/p99 latency, throughput degradation, timeouts under load, CPU spikes, GC pauses, event-loop lag, or monotonic memory/RSS growth (OOM kills).

## 3. Inputs, Outputs & Prerequisites
- **Required Inputs:** Specific performance symptom (affected endpoint/job, baseline vs. degraded metrics, time window, workload profile); target repository and runtime environment.
- **Expected Outputs:** Scoped Problem Statement, RED + USE diagnostic summary, Profiling Evidence (hot stack frames, off-CPU waits, or growing heap retainer paths), proven root bottleneck, and benchmark-verified fix recommendation (or minimal fix).
- **Prerequisites:** `debug` discipline; `git status --short`. Load `GEMINI.md` and `../../references/debugging-and-profiling-matrix.md` (Section 4).

## 4. Execution Procedure
1. **Define Scoped Problem Statement:** Record (a) what proves a performance problem exists, (b) whether the system ever met its target, (c) what changed recently, and (d) exact target percentiles (**p50/p95/p99**, never averages alone).
2. **Apply RED Method (Service-First Impact):** Measure **Rate** (req/s), **Errors**, and **Duration** distribution per endpoint/job to narrow investigation to the exact slow path and window.
3. **Apply USE Method (Resource & Software Bottlenecks):** For CPU, memory, disk, network, DB connection pools, thread pools, and mutexes check **Errors** -> **Saturation** (run queue, pool wait queue, event-loop delay, lock contention) -> **Utilization**. Rule out clean resources explicitly.
4. **Select & Capture Targeted Profile (Healthy vs. Degraded):**
   - **High CPU:** Capture CPU flame graph (`node --cpu-prof`, `py-spy`, `go tool pprof`, `async-profiler`, `perf`); inspect every frame occupying >1–5% of width (remember flame graph X-axis is alphabetical population, not time).
   - **Low CPU + High Latency (Off-CPU Blocking):** Profile off-CPU / wall-clock / blocking / mutex wait (`go pprof block/mutex`, `async-profiler -e wall`, eBPF off-CPU, distributed trace spans, DB `EXPLAIN (ANALYZE, BUFFERS)`).
   - **Monotonic Memory Growth / OOM:** Distinguish RSS vs. managed heap; capture **3-snapshot heap comparison** (baseline -> load 1 -> load 2, forcing GC before snapshot) or allocation flame graph (`memray`, `pprof heap`, V8 DevTools Comparison sorted by `Size Delta` + Dominator Tree/Retainers). Check classic culprits: unbounded caches/Maps, retained closures, dangling event listeners/timers, unclosed streams/clients.
5. **Prove Bottleneck Before Changing Code:** Quantify the exact % of latency, CPU, or retained bytes attributable to the suspect component (Amdahl's Law check: optimizing a 2% path cannot yield a 50% speedup).
6. **Verify Optimization Under Identical Workload:** Apply minimal targeted fix (or hand off complex redesign to `performance-debugging` (`references/scalability-and-optimization.md`)), re-run identical reproducible benchmark (`benchstat -count=10` or multi-run p50/p95/p99 comparison), and confirm zero functional regressions.

## 5. Decision-Making Rules
- **IF** bottleneck is inside a database query/index -> invoke `boundary-debugging` (Track B) + `database-development`.
- **IF** bottleneck requires architectural caching, concurrency redesign, or capacity modeling -> hand off to `performance-debugging` (`references/scalability-and-optimization.md`).
- **IF** no profiler or representative load is available -> perform static algorithmic/allocation/I/O-loop analysis (`O(n²)` loops, sync I/O on event loop, N+1 calls, unbounded buffers), label findings `HYPOTHESIS — requires live profile confirmation`, and provide exact profiler commands.

## 6. Safety Constraints & Failure Handling
- **Safety Constraints:** Enforce `GEMINI.md`. Never expose `pprof` or inspector ports publicly. Avoid high-overhead tracing (`strace`, full heap dumps pausing JVM) on busy production instances without explicit operator approval. Never trade correctness or thread-safety for micro-speedups.
- **Failure Handling:** Cap tuning iterations at 3 without measurable improvement; if a fix fails to move p95/p99 or memory slope, revert the change and re-profile rather than stacking unverified tweaks.

## 7. Validation & Completion Criteria
- **Validation Criteria:** Before vs. after measurements under identical conditions confirm target improvement (latency percentiles, throughput, or flat post-GC heap slope) and all functional tests pass.
- **Completion Criteria:** Proven bottleneck documented with exact metrics, root mechanism explained, and regression benchmark/alert recommended.

## 8. Reporting Format
Standard Skill Execution Report (`../../references/structured-output-schemas.md`) with **RED/USE Triage Summary**, **Profile Hotspots**, and **Before vs. After Benchmark Table** (`Metric | Baseline | After Fix | Delta | Measurement Command`).

## 9. Related Skills & Non-Use Conditions
- **Related Skills:** Feeds `performance-debugging` (`references/scalability-and-optimization.md`); composes with `boundary-debugging` and `error-handling-and-concurrency`.
- **Do NOT Use When:** Profiling compiler/CI build speed (`tech-debt`) or optimizing code with no measured bottleneck (`performance-debugging` (`references/scalability-and-optimization.md`) evaluates trade-offs first).

## On-Demand Deep Reference
- For CPU/memory tuning, Gunther USL, and Little's Law scalability modeling, read [scalability-and-optimization.md](./references/scalability-and-optimization.md).
