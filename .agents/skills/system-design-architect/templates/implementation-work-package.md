---
id: WP-01
title: "<Concise Module / Feature Lane Title>"
wave: 1
assigned_role: "<Backend / Frontend / DB / Integration Worker>"
worktree_branch: "feat/wp-01-<slug>"
---

# Implementation Work Package: WP-01 — <Title>

> **Pre-Flight Check:** Run `python3 scripts/validate_architecture.py work-packages <wp-dir>` before starting execution. All 9 sections below are mandatory.

## 1. Responsibility
<Single cohesive engineering outcome owned by this contributor/agent.>

## 2. Scope
- **In Scope:** <Exact behaviors, endpoints, schemas, or UI flows to implement.>
- **Out of Scope (Negative Constraints):** <Explicitly list adjacent tasks or refactors NOT to touch.>

## 3. Owned Files and Directories (Committed Write Scope)
> This worker holds exclusive write authority ONLY over the paths listed below.

- `src/modules/<module_name>/`
- `tests/modules/<module_name>/`

### Contingent Scope (Read Premise — Escalate Before Mutating)
- `docs/specs/contract-<module_name>.md`

### Frozen Shared Surfaces (Read-Only — Strictly Forbidden to Edit)
- `src/shared/contracts/`
- `src/app/router.ts`
- `package.json`

## 4. Dependencies
- **Upstream Work Packages (Must Merge Before This Lane Merges):** `None` (or list exact IDs: `WP-01`, `WP-02`)
- **Pre-Requisite Base Commit:** Wave 0 frozen contract commit `<commit-sha-or-tag>` on `main`.

## 5. Interfaces and Contracts
- **Implements Contract:** `docs/specs/contract-<module_name>.md` (and/or `docs/specs/api-<module_name>.md`)
- **Consumes Contracts:** `<Exact typed interface names from src/shared/contracts/>`
- **Mid-Flight Change Rule:** Do NOT alter shared types locally; report any contract gap to the architect for a central Wave 0 patch.

## 6. Inputs and Outputs
- **Inputs:** <Request DTOs, domain events consumed, environment variables>
- **Outputs:** <Response DTOs, DB rows written to owned schema, outbox events emitted, RFC 9457 error types>

## 7. Acceptance Criteria
1. <Verifiable behavioral criterion 1>
2. <Verifiable security/invariant criterion 2 (e.g., cross-tenant access denied)>
3. <Verifiable failure/idempotency criterion 3>

## 8. Testing Requirements
- **Unit Tests:** <Pure domain logic + edge cases + illegal state transitions>
- **Integration / Contract Tests:** <Real DB/schema test + contract serialization + error shapes>
- **Verification Command (Must Pass Green Before PR):** `<exact runnable command, e.g., npm test -- tests/modules/<module_name>>`

## 9. Integration Requirements
- **Worktree & Runtime Isolation:** Branch `feat/wp-01-<slug>`, dedicated port `<e.g., 3101>`, dedicated DB schema/instance `<e.g., test_wp01>`, dedicated cache prefix `wp01:`.
- **Merge Order & Gate:** Merge in Wave `<N>` after upstream dependencies; pass full repo typecheck, import-boundary lint, and fresh-context read-only Verifier review before merging into integration branch / `main`.
