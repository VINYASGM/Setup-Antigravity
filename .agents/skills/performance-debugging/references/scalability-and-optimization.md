<!-- Performance Optimization & Scalability Modeling (On-Demand Reference) -->
# Performance Optimization, Memory Optimization & Scalability Assessment

## 1. Purpose
Deliver measurable, trade-off-explicit performance, memory, and scalability improvements grounded in profiling data, Core Web Vitals budgets, and queueing/scalability laws—avoiding speculative micro-optimizations that complicate code for negligible gain.

## 2. Invocation Conditions
- Optimizing a proven CPU, I/O, query, frontend, or memory bottleneck (following `performance-debugging`).
- Assessing whether an architecture will scale linearly, plateau (contention), or go retrograde (coherency) under projected traffic/data growth.

## 3. Inputs, Outputs & Prerequisites
- **Required Inputs:** Measured baseline metrics (p50/p95/p99 latency, throughput vs. concurrency points, heap/RSS profile, or field/lab CWV); target SLA/SLO or projected growth multiplier (e.g., 5×–10× load).
- **Expected Outputs:** Bottleneck & Scalability Model (USL contention/coherency diagnosis + Little's Law concurrency math), ranked optimization proposals with explicit complexity/memory/consistency trade-offs, implemented optimizations (if requested), and before/after benchmark proof.
- **Prerequisites:** `performance-debugging` baseline (or measured production/load-test telemetry); `git status --short`. Load `GEMINI.md` and `../../../references/debugging-and-profiling-matrix.md` (Section 4).

## 4. Execution Procedure
1. **Validate Baseline & Optimization ROI:** Confirm the bottleneck accounts for a material share of total latency, memory, or cost. Reject optimizations on cold paths (<2% share) unless legally/SLA-mandated.
2. **Optimize CPU & Algorithmic Efficiency (if CPU-bound):**
   - Attack order of magnitude first: fix algorithmic complexity (`O(n^2)` -> `O(n log n)` / `O(n)`), eliminate redundant parsing/serialization/regex recompilation, batch I/O & DB calls, move work off hot request paths into async workers, and cache with explicit TTL/max-size/invalidation policy.
3. **Optimize Memory & GC Pressure (if Memory-bound):**
   - Eliminate leaks identified via 3-snapshot heap comparison (bound caches via LRU/TTL, clear listeners/timers/AbortSignals, break unintended closure retention, close streams/DB clients).
   - Reduce allocation churn on hot loops (stream large payloads instead of buffering whole files in RAM, avoid wide unnecessary object copies, set explicit runtime heap caps such as Node `--max-old-space-size` at ~75% container RAM).
4. **Optimize Frontend Core Web Vitals (if Web UI — target p75):**
   - **LCP <=2.5 s:** Cut TTFB, inline critical CSS, preload/prioritize hero image (`fetchpriority="high"`, never lazy-load LCP image), optimize image format/size.
   - **INP <=200 ms:** Break main-thread long tasks (>50 ms) using `scheduler.yield()`, slim interaction handlers, defer third-party scripts, virtualize huge DOM lists.
   - **CLS <=0.1:** Explicit `width`/`height` or `aspect-ratio` on media/ads/iframes, `font-display: swap`, never inject dynamic banners above existing viewport content.
5. **Model Scalability (Universal Scalability Law & Little's Law):**
   - Apply **Little's Law** (`L = λ × W`) to size active concurrency, worker pools, and DB connections from real arrival rate and service time (avoid over-allocating idle DB connections that burn CPU).
   - Evaluate **Universal Scalability Law**: `X(N) = (γ × N) / (1 + α(N − 1) + β × N(N − 1))`, where `α` = **contention** (shared locks, single DB writer, saturated pools -> throughput plateau `γ / α`) and `β` = **coherency** (distributed cache invalidation, cross-node coordination, consensus -> quadratic retrograde collapse past peak concurrency `N* = √((1 − α) / β)`).
   - Recommend targeted architectural fixes: reduce `α` via sharding/partitioning, read replicas, connection pooling, lock-splitting, async queues; reduce `β` via stateless share-nothing services, partitioning state ownership, and avoiding chatty distributed transactions.
6. **Benchmark Before vs. After:** Re-run identical workload/load test/profiler; verify functional tests still pass with zero semantic regressions.

## 5. Decision-Making Rules
- **IF** adding a cache -> require explicit **bounded size**, **TTL**, **invalidation strategy**, **stampede protection**, and **stale-data tolerance**; never add unbounded in-memory Maps.
- **IF** performance improvement degrades readability or adds distributed complexity -> quantify exact measured gain and require explicit trade-off sign-off.
- **IF** no load measurements exist for USL fitting -> conduct qualitative contention (`α`) and coherency (`β`) architectural risk mapping and prescribe the minimal multi-concurrency load experiment needed to fit `α`, `β`, and `γ`.

## 6. Safety Constraints & Failure Handling
- **Safety Constraints:** Enforce `GEMINI.md`. Never sacrifice data consistency, security checks, or error handling for speed. Do not extrapolate single-user laptop timings linearly to production concurrency. Delegate Git ops via `../../../references/orchestration-routing.md`.
- **Failure Handling:** Cap optimization attempts at 3; revert any change that fails to produce statistically repeatable gains or regresses memory/tail latency.

## 7. Validation & Completion Criteria
- **Validation Criteria:** Reproducible before/after benchmarks (p50/p95/p99, memory slope, CWV, or load throughput) verify improvement; all unit/integration tests pass.
- **Completion Criteria:** Measured bottleneck improved (or capacity ceiling rigorously modeled) with explicit trade-offs and ongoing regression alerts documented.

## 8. Reporting Format
Standard Skill Execution Report (`../../../references/structured-output-schemas.md`) with **Optimization Trade-Off Matrix** (`Change | Target Bottleneck | Measured Before -> After | Complexity/Memory/Consistency Trade-Off`) and **USL Scalability Profile** (when scaling assessed).

## 9. Related Skills & Non-Use Conditions
- **Related Skills:** Follows `performance-debugging`; composes with `database-development`, `frontend-ui`, `error-handling-and-concurrency`, and `deploy-checklist`.
- **Do NOT Use When:** Root bottleneck has not yet been measured (`performance-debugging`) or optimizing CI/compiler build speed (`tech-debt`).
