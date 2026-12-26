---
name: configuration-and-environment
description: >-
  Audits and structures 12-Factor config, startup schema validation, .env.example contracts, secret separation, and leak response. Use for env vars or config drift; not for general AppSec reviews (security-review).
---

# Configuration & Environment Management

## 1. Purpose
Establish an explicit, validated, Twelve-Factor configuration boundary between code and deploy environments—preventing configuration sprawl, dev/prod drift, and credential leaks across source code, client bundles, and CI logs.

## 2. Invocation Conditions
- Designing or refactoring application config loaders, feature flags, or environment variables.
- Auditing `.env` hygiene, dev/staging/prod parity, or remediating hardcoded/leaked secrets.

## 3. Inputs, Outputs & Prerequisites
- **Required Inputs:** Target repository/service; deployment environments (local, CI, staging, prod); secrets-management mechanism (if known).
- **Expected Outputs:** Validated startup config schema/contract, synchronized `.env.example`, `.gitignore`/container-ignore checks, secrets-scan findings & rotation checklist (if any leak found), and config unit tests.
- **Prerequisites:** Only when runtime/env-prefix rules or CI workflows are unknown, run `codebase-analysis`; check `git status --short`. Load `GEMINI.md`, `../../references/safe-file-ops-and-cleanup.md` (Section 4), and `../../references/security-checklists.md` (A02:2025).

## 4. Execution Procedure
1. **Inventory All Configuration & Secret Inputs:** Search source code, containerfiles, compose files, and CI configs for `process.env`, `os.environ`, `os.Getenv`, `std::env`, `IConfiguration`, `@Value`, config YAML/JSON/TOML files, and hardcoded URLs/keys. Classify each key into: **Runtime Settings**, **Backing-Service Handles**, **Secrets**, or **Feature Flags**.
2. **Enforce Strict Secret vs. Non-Secret Separation:**
   - Ensure zero plaintext secrets exist in source files, committed config files, Docker image layers, or frontend public prefixes (`NEXT_PUBLIC_*`, `VITE_*`, `REACT_APP_*`).
   - Recommend runtime injection from a secrets manager (AWS Secrets Manager, GCP Secret Manager, Vault, ESO) for production credentials rather than static committed `.env` files.
   - Verify `.gitignore` and `.dockerignore` exclude `.env`, `.env.local`, `*.pem`, `*.key`, and local credential caches.
3. **Implement Fail-Fast Startup Config Validation:** Centralize config parsing in one typed module (e.g., Zod, Pydantic Settings, envconfig, strongly typed Options) that validates required keys, types, ranges, and URL formats at startup—failing immediately with clear variable names (never printing secret values) instead of crashing mid-request.
4. **Synchronize `.env.example` & Eliminate Config Sprawl:** Update `.env.example` with every required/optional key, concise description, and safe dummy placeholders (`replace-with-local-dev-secret`). Flag unused/dead config keys and environment-name `if (env === 'prod')` branches that should be orthogonal capability flags.
5. **Run Secrets & CI-Hygiene Scan:** Run `gitleaks`/`betterleaks` on working tree/diff and `trufflehog` (when available) on history. In CI workflows, check for least-privilege tokens (`permissions: read-all` default) and secret masking in logs.
6. **Verify Config Tests & Parity:** Add unit tests validating config parsing, missing-required-key fail-fast, default values, and boundary constraints; verify local backing services match production semantics (Dev/Prod parity).

## 5. Decision-Making Rules
- **IF** a real secret is detected in working tree OR Git history -> **CRITICAL**: never merely delete the line and declare success; instruct immediate **credential rotation/revocation**, blast-radius audit, owner assignment, and delegate any Git history/commit remediation to `git-guardrails / parallel-dev-orchestrator`.
- **IF** a frontend app uses env vars -> strictly audit every public-prefixed variable to ensure zero private API keys or admin tokens leak into client JS bundles.
- **IF** config values do not vary across deploys -> keep them in versioned code/constants rather than bloating environment variables.

## 6. Safety Constraints & Failure Handling
- **Safety Constraints:** Enforce `GEMINI.md`. NEVER print, log, or embed real `.env` secret values in reports, diffs, or tests. NEVER overwrite a developer's local untracked `.env` file. Delegate Git ops via `../../references/orchestration-routing.md`.
- **Failure Handling:** Cap repair loops at 3 attempts. If secrets scanners are unavailable locally, perform deterministic regex/entropy grep inspection and mark automated history scanning `UNVERIFIED`.

## 7. Validation & Completion Criteria
- **Validation Criteria:** Startup config schema tests pass; `.env.example` matches 100% of referenced env vars in code; secrets scan reports 0 unrotated live credentials; build/tests pass.
- **Completion Criteria:** Application builds once and runs cleanly across environments via validated external config with zero secret exposure.

## 8. Reporting Format
Markdown report with **Configuration Contract Table** (`Variable | Category | Required? | Default | Secret? | Validated At Startup? | Documented in .env.example?`). Emit the JSON envelope from `../../references/structured-output-schemas.md` only for orchestrated multi-wave handoffs.

## 9. Related Skills & Non-Use Conditions
- **Related Skills:** Composes with `security-review`, `deploy-checklist`, `documentation`, and `tech-debt`.
- **Do NOT Use When:** Cleaning dead source code (`reference-verified-cleanup`) or implementing cloud Terraform/Kubernetes stacks from scratch.
