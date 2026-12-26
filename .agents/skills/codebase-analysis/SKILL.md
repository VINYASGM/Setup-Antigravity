---
name: codebase-analysis
description: >-
  Evidence-based repository onboarding: stack, layout, entry points, build/test commands, conventions, and fragile areas using .antigravity/graph.json first. Use before scoping unfamiliar changes; skip for single-file edits when layout is known.
---

# Complete Codebase Analysis & Repository Structure Understanding

## 1. Purpose
Build a verified, citation-backed map of an unfamiliar repository's structure, technology stack, entry points, conventions, and verification commands so downstream engineering work never relies on guesses.

## 2. Invocation Conditions
- Entering an unfamiliar repository or monorepo package prior to development, debugging, refactoring, or auditing.
- Answering structural questions ("where does X live?", "how is this project built and tested?").

## 3. Inputs, Outputs & Prerequisites
- **Required Inputs:** Repository root path; optional focus area or task goal to bound inspection depth.
- **Expected Outputs:** Evidence-backed Repository Intelligence Brief (stack inventory, annotated directory map, entry points, core modules, standing conventions, verified commands, critical/fragile file list).
- **Prerequisites:** Read `GEMINI.md` and `../../references/stack-detection-matrix.md`. Confirm read-only access; do NOT modify any repository files.

## 4. Execution Procedure
1. **Inspect Workspace & VCS State (Read-Only):** Run `git status --short`, inspect top-level directory entries, check `.gitmodules` (submodules), and identify monorepo roots (`pnpm-workspace.yaml`, `nx.json`, `turbo.json`, `Cargo.toml`, `go.work`, `pyproject.toml`).
2. **Detect Technology Stack & Toolchains:** Match manifests and lockfiles against `../../references/stack-detection-matrix.md`. Record exact language versions, runtime pins (`.nvmrc`, `.python-version`, `rust-toolchain.toml`, `go.mod`), and frameworks with `path:line` citations.
3. **Read Governance & Standing Conventions:** Inspect `AGENTS.md`, `GEMINI.md`, `.cursor/rules/`, `CONTRIBUTING.md`, `README.md`, `docs/adr/`, `.editorconfig`, formatter/linter configs, and CI workflows (`.github/workflows/`, `.gitlab-ci.yml`). Treat CI workflows as ground truth for authoritative build/lint/test commands.
4. **Map Directory Layout & Entry Points:** Trace top-level and domain folders (`src/`, `app/`, `cmd/`, `pkg/`, `internal/`, `services/`, `packages/`, `tests/`, `migrations/`, `infra/`). Locate exact executable/request entry points (HTTP servers, CLI `main`, background workers, cron jobs, UI root, library exports).
5. **Identify Core Modules & Shared Bottlenecks:** Locate primary domain modules, shared types/schemas, route/DI registries, auth middleware, database layer, and configuration loaders. Flag critical/fragile files (high fan-in modules, global configs, schema/migration directories, vendored/generated paths).
6. **Verify Baseline Commands (Optional Non-Destructive Check):** If shell access exists and the user permits command execution, confirm exact strict-install, build, lint, and fast unit-test commands without altering tracked files.

## 5. Decision-Making Rules
- **IF** repository exceeds ~500 files or is a monorepo -> map workspace root first, then deep-dive only packages relevant to the user's focus area to avoid context overflow.
- **IF** `README.md` conflicts with CI workflow files or `package.json`/`Makefile` -> treat CI workflows and executable configs as ground truth and flag the README drift.
- **IF** generated or vendored directories exist (`dist/`, `build/`, `vendor/`, `node_modules/`, `.venv/`) -> record them as read-only/excluded from manual edits and skip traversing their internals.

## 6. Safety Constraints & Failure Handling
- **Safety Constraints:** Strictly **read-only**—never edit, format, delete, or run destructive commands. Cite `path:line` for every claim; mark uninspected areas `UNVERIFIED`. Obey `GEMINI.md`.
- **Failure Handling:** If directory listings are truncated or shell tools are absent, request specific manifest/CI files from the user and explicitly list coverage gaps. Never fabricate missing files or commands. Cap retries at 3.

## 7. Validation & Completion Criteria
- **Validation Criteria:** Every claimed framework, entry point, and command traces to a real inspected file (`path:line`).
- **Completion Criteria:** Downstream skills can immediately locate target modules, honor repo conventions, and run exact verification commands without blind searching.

## 8. Reporting Format
Markdown report containing: Stack & Toolchain Table, Annotated Directory Map, Entry Points & Core Modules, Verified Commands, Standing Conventions, and Fragile/Protected Files. Emit the JSON envelope from `../../references/structured-output-schemas.md` only for orchestrated multi-wave handoffs.

## 9. Related Skills & Non-Use Conditions
- **Related Skills:** Upstream of nearly all skills; pairs with `codebase-analysis` (`references/architecture-and-flow-discovery.md`) and `tech-debt`.
- **Do NOT Use When:** Repository layout and commands are already verified in the current session, or when deep call-graph tracing (`codebase-analysis` (`references/architecture-and-flow-discovery.md`)) or code changes (`feature-dev`, `backend-and-api-development`, `surgical-edits`) are the sole requested action.

## On-Demand Deep Reference
- For architecture style, dependency graphs, runtime/data flows, and API inventories, read [architecture-and-flow-discovery.md](./references/architecture-and-flow-discovery.md).
