# Testing Architecture, Test Doubles, Flakiness & PRR Guide (Shared Reference)

## 1. Layered Test Strategy (Modern Pyramid / Trophy)

| Layer | Purpose & Speed | What Belongs Here | Anti-Patterns to Reject |
| --- | --- | --- | --- |
| **Static Base** | Milliseconds (pre-test) | Strict types, linters, schema validators, architecture fitness rules | Relying on unit tests to catch type or import-boundary bugs |
| **Unit Tests** | Milliseconds, in-process | Pure business logic, calculations, state transitions, edge/boundary cases, property-based invariants (`Hypothesis`, `fast-check`, `proptest`) | Mocking every internal collaborator; testing private methods; duplicating production logic in assertions |
| **Narrow Integration & Contract Tests** | Seconds, hermetic | Real DB queries/migrations (Testcontainers with pinned image + dynamic port), serialization, authz middleware, OpenAPI/AsyncAPI/Pact contract tests, `Schemathesis` schema fuzzing | Shared mutable DBs across parallel tests; SQLite substitutes hiding PostgreSQL locking/SQL bugs |
| **Critical-Path E2E** | Minutes, thin cap | Revenue/security-critical user journeys (signup/login, checkout, role-based access, core workflow) against real wired stack | Ice-cream-cone suites; brittle CSS/XPath layout selectors; hardcoded `sleep()` waits |

## 2. Test Behavior, Not Implementation & Test Double Hierarchy (Meszaros / Fowler)

Choose the **least judgmental** collaborator in strict priority order:
1. **Real pure object:** Use real domain objects whenever fast and deterministic.
2. **In-memory Fake (at a port):** Working lightweight implementation (e.g., in-memory repository, controllable clock) verified by the same contract test suite as the real adapter. Keep fakes strictly in test-only source sets so they can never ship to production.
3. **Stub:** Supplies canned state/answers without asserting call choreography (e.g., fixed exchange rate or feature flag).
4. **Spy:** Records side-effect calls (emails sent, domain events emitted) so the test asserts on minimal observable facts after execution.
5. **Strict Mock (Last Resort):** Pre-configured interaction expectations. Use ONLY when the exact call protocol is itself the external contract; overusing mocks breaks tests on valid refactors while masking integration bugs.

## 3. Empirical Flaky Test Triage Taxonomy (Luo et al., Apache FSE 2014 / Google)

Never "just rerun" or mask flakiness with blind retries; Google's testing guidance notes that once flake rates approach ~1%, teams stop trusting test failures. Diagnose by Luo et al.'s empirical root-cause shares:
1. **Async Wait (~45%):** Fixed `sleep`/`setTimeout` assumptions. Fix by awaiting explicit observable conditions, deterministic signals, or framework auto-wait locators.
2. **Concurrency (~20%):** Races on shared in-memory objects or parallel test interference (97% touched in-memory objects). Fix via synchronization primitives, isolated instances, and `-race`/thread sanitizers.
3. **Test Order Dependency (~12%):** Shared mutable fixtures, DB rows, caches, env vars, or browser storage leaking across tests. Fix via per-test unique IDs/transactions/schemas and strict teardown.
4. **Environment / Resource / Time / Randomness (~23%):** Hardcoded timezones/clocks, unseeded RNGs, unordered map iteration, CPU/memory pressure. Fix via injected clocks, seeded RNGs, pinned containers, and explicit sorting.

## 4. Behavioral Coverage & Assertion Quality

- Line coverage is a **floor diagnostic, never a proof of quality** (high coverage can have zero meaningful assertions).
- Apply **Red-Green verification** on every new bug/feature test: confirm the test fails for the right reason before the fix (or against a deliberate fault) and passes after.
- Use **Mutation Testing** (`Pitest`, `Stryker`, `mutmut`, `cargo-mutants`) on critical business logic to surface surviving mutants (weak assertions, missing boundary checks like `>=` vs `>`).

## 5. Production Readiness Review (PRR) Six-Pillar Scorecard

Grade each pillar `PASS`, `RISK (Timed Waiver)`, or `FAIL (Launch Blocker)` with linked deterministic evidence:
1. **Reliability & Resilience:** Health/readiness checks covering critical deps; timeouts + propagated deadlines; bounded retries with jitter; idempotency keys on writes/webhooks; circuit breaking / graceful degradation; zero SPOFs.
2. **Security & Compliance:** Clean SAST/SCA/secrets scans; zero plaintext secrets; least-privilege IAM/RBAC; authz tests (BOLA/BFLA); TLS 1.2+; PII redaction in logs.
3. **Observability & SLOs:** Four Golden Signals (Latency p50/p95/p99, Traffic, Errors, Saturation); structured logs with request/trace ID (`traceparent`); defined SLOs & actionable paging alerts linked to runbooks.
4. **Data & Schema Safety:** Backward-compatible Expand-Contract migrations; `lock_timeout` + concurrent indexes; verified backup/restore drill matching RPO/RTO; retention policies.
5. **Performance & Capacity:** Load/soak baseline against projected peak; USL contention/coherency bottleneck assessment; bounded queues, pools, caches, and pagination caps.
6. **Operability & Rollback:** Rehearsed rollback/canary/feature-flag kill-switch; runbooks for top 5 failure modes; service catalog & on-call ownership recorded.
