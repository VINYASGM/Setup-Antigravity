---
name: testing-strategy
description: >-
  Design layered test architectures, test plans, and test-double strategies (unit, Testcontainers integration, contract, thin E2E). Trigger on "test strategy/plan" or authoring test suites; use tdd for task-level Red-Green-Refactor and regression-and-failure-triage for flaky tests.
---

# Testing Strategy & Architecture

Design fast, hermetic, behavior-focused test architectures balancing confidence, speed, and maintenance. Load `../../references/testing-and-doubles-guide.md` for Meszaros/Fowler test doubles, flaky taxonomy, and coverage details.

## Layered Test Pyramid
- **Static Base:** Typechecking, linting, schema/contract validation, architecture boundary checks.
- **Unit Tests (Many, Fast):** Pure logic, invariants, edge cases, negative paths.
- **Integration & Contract Tests (Some, Hermetic):** Real seams using **Testcontainers** or ephemeral isolated DBs/HTTP servers; consumer/provider contract conformance (`oasdiff`, `buf breaking`, schema tests).
- **E2E Tests (Few, Thin):** Critical user journeys only (mocks off).

## Test Doubles Hierarchy (Meszaros / Fowler)
Prefer **real in-process code** → **Fake** (lightweight working implementation) → **Stub** (canned responses) → **Mock** (interaction verification, use sparingly only at true external boundaries). Avoid brittle over-mocking that tests implementation details instead of observable behavior.

## Strategy by Component Type
- **API endpoints:** Logic unit tests, HTTP integration tests, contract tests, authz negative tests.
- **Data pipelines / DB:** Schema/migration tests, transformation correctness, idempotency tests.
- **Frontend:** Component + interaction tests, visual regression, WCAG 2.2 accessibility checks (`accessibility-audit`).
- **CLI / Hooks / Infra:** Stdin/stdout schema contract tests, smoke tests, negative security tests, OS path isolation tests.

## Authoring & Verification Workflow
1. Prioritize business-critical paths, error handling, edge cases, security boundaries, and data integrity; skip trivial getters/framework internals.
2. Author deterministic, independent tests with zero shared mutable state or arbitrary `sleep` waits.
3. Run the actual test command (e.g., `npm test`) and verify exit code `0` and pass counts. Never weaken assertions to force green.

## Output & Non-Use Conditions
- **Output:** Concise test plan listing component layer, test type, double choice, concrete cases (happy + negative + edge), behavioral coverage gaps, and exact verification commands.
- **Related Skills:** `tdd` (Red-Green-Refactor loop), `regression-and-failure-triage` (flaky/legacy characterization tests), `coverage-and-validation` (mutation testing & schema fuzzing).
- **Do NOT Use When:** Debugging a single production crash (`debug`) or running a live browser visual QA pass (`ui-review`).
