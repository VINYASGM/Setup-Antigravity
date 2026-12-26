# Legacy Forensics, Build Profiling & CI/CD Health Assessment (Shared Reference)

Load on demand from `tech-debt`, `codebase-analysis`, and `deploy-checklist`. Preserves full analytical workflows from legacy health assessment and build/CI/CD profiling.

## 1. Legacy Churn × Complexity Forensics & Seam Analysis

1. **Hotspot Detection (CodeScene / Tornhill):** Rank files by `change_frequency(6-12m) × complexity` via read-only `git log --format=format: --name-only --since="12 months ago"` (avoid POSIX pipelines on Windows PowerShell — group in PowerShell `Group-Object | Sort-Object Count -Descending | Select-Object -First 25`). High churn + high complexity = top ROI target; high complexity + zero churn = leave alone unless modified.
2. **Temporal Coupling:** Identify file pairs that repeatedly change in the same commits without explicit imports — hidden architectural coupling or shotgun surgery.
3. **Michael Feathers Seams:** Before refactoring untested legacy code, locate link/object/preprocessing seams where behavior can be substituted for **characterization tests** (`regression-and-failure-triage`) without changing production logic.
4. **Fowler Technical Debt Quadrant:** Classify every major item as **Deliberate vs. Inadvertent** × **Prudent vs. Reckless**. Only pay down debt blocking active delivery, causing incidents, or creating security/reliability risk.
5. **Health Scorecard Dimensions:** Architecture cohesion/cycles, test safety net (fast/hermetic/behavioral), defect/incident trend, dependency freshness/CVEs, build speed/flakiness, onboarding clarity.

## 2. Build & Monorepo Cache Profiling

Always profile with built-in trace/timing flags before tweaking build configs:
- **TypeScript:** `tsc --noEmit --generateTrace ./trace --extendedDiagnostics` (check hot types, redundant project refs, `skipLibCheck` trade-offs).
- **Rust:** `cargo build --timings` (inspect serial crate bottlenecks, proc-macro cost, split crates, `sccache`).
- **JVM / Gradle / Maven:** `--scan` or `--profile`, configuration cache, build cache, incremental compilation.
- **Node / Monorepo (Turborepo / Nx / Bazel):** Inspect cache hit rates, undeclared inputs/outputs invalidating hashes, remote caching, and task graph critical path.
- **Python / Go:** `pytest --durations=20`, `go build -x` / test cache invalidation.

## 3. DORA 5 Metrics & CI/CD Supply-Chain Audit

- **DORA 5 (track trends, never game single targets):** Deployment Frequency, Lead Time for Changes, Change Failure Rate, Failed Deployment Recovery Time, Rework Rate.
- **CI Pipeline Hardening Checklist:**
  - Pin all third-party GitHub Actions / CI plugins to **full 40-character commit SHAs** (not mutable `@v4` tags).
  - Set explicit least-privilege `permissions:` (default `contents: read`).
  - Eliminate untrusted PR input interpolation in `run:` scripts (pass via `env:` vars to prevent script injection).
  - Separate fast PR gates (< 5–10 min: lint, typecheck, unit, secret/vuln scan) from slow nightly/post-merge suites.
  - Ensure reproducible lockfile installs (`npm ci`, `pnpm install --frozen-lockfile`, `uv sync --frozen`).
  - Confirm rollback artifact immutability and retention.
