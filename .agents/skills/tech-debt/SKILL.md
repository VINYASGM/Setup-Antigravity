---
name: tech-debt
description: >-
  Audit, categorize, and prioritize technical debt, legacy churn×complexity hotspots, Feathers seams, build profiling bottlenecks, and CI/CD health. Trigger on "tech debt", "code health", or "what should we refactor"; not for refactoring a single function (simplify).
---

# Tech Debt, Legacy Forensics & Build Health

Systematically identify, categorize, and prioritize technical debt, legacy fragility, and build/CI health risks. For deep forensics (churn×complexity, Feathers seams, Fowler Quadrant), build trace flags, and DORA 5 / CI SHA-pinning checklists, read [legacy-and-build-assessment.md](../../references/legacy-and-build-assessment.md).

## Categories

| Type | Examples | Risk |
| --- | --- | --- |
| **Code debt** | Duplicated logic, high cognitive complexity (>15), magic numbers | Bugs, slow development |
| **Architecture debt** | Coupled hotspots, circular deps, wrong data store | Scaling & parallel limits |
| **Test debt** | Missing characterization/integration tests, flaky tests | Regressions ship |
| **Dependency debt** | Outdated/vulnerable/unmaintained libraries | Supply-chain risk |
| **Documentation debt** | Missing runbooks, stale READMEs, doc drift | Onboarding pain |
| **Build / CI debt** | Slow uncached builds, mutable CI action tags, manual deploys | Slow feedback, incidents |

## Prioritization & Classification
1. Classify each item with **Fowler's Quadrant** (Deliberate/Inadvertent × Prudent/Reckless) and weight against **real Git churn** (high complexity + zero churn = low ROI unless touched).
2. Score active items:
   - **Impact** (1–5: team drag), **Risk** (1–5: outage/security/regression), **Effort** (1–5: inverted — lower effort = higher priority).
   - `Priority = (Impact + Risk) × (6 - Effort)`

## Verification, Output & Non-Use Conditions
- **Verify:** Ground every hotspot/debt claim in `file:line`, `git log` churn counts, or profiler trace output (label unmeasured claims `INFERRED`/`UNVERIFIED`).
- **Output:** Prioritized backlog table (`ID | Category | Evidence | Quadrant | Priority Score | Suggested Seam/Action | Verification Gate`) plus phased roadmap compatible with ongoing feature delivery.
- **Related Skills:** `regression-and-failure-triage` (characterization tests BEFORE touching legacy seams), `simplify` (structural refactoring), `dependency-audit-and-updates`, `reference-verified-cleanup`.
- **Do NOT Use When:** Implementing the refactor itself (`simplify` + `surgical-edits`) or diagnosing a single runtime bug (`debug`).
