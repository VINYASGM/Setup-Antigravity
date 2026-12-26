---
name: deploy-checklist
description: >-
  Pre-deployment verification checklist and SRE 6-pillar Production Readiness Review (PRR) with Ship/Waiver/Hold gate and rollback triggers. Use before shipping releases, DB migrations, or feature flags; use ui-release-gate for UI-only launch QA.
---

# Deploy Checklist & Production Readiness Review (PRR)

Verify release readiness, deployment execution, post-deploy health, and rollback criteria before shipping. For the detailed 6-pillar SRE PRR scorecard, read [testing-and-doubles-guide.md](../../references/testing-and-doubles-guide.md).

## SRE 6-Pillar PRR Gate (`SHIP` | `WAIVER` | `HOLD`)
Score each pillar (`PASS` / `WAIVER` with owner+expiry / `HOLD` blocker):
1. **Reliability** — timeouts, retries with backoff/jitter, circuit breakers, graceful degradation, single-AZ/instance loss tolerance.
2. **Security** — zero critical CVEs, secrets externalized, authz/headers verified (`security-review`), no sensitive/temp files in PR (`git-guardrails`).
3. **Observability** — structured logs (no PII/secrets), RED/USE metrics, dashboards, actionable alerts with runbooks.
4. **Data & Migrations** — reversible Expand-and-Contract migrations, tested backup/restore, idempotency.
5. **Performance & Capacity** — load/latency baseline, connection-pool & rate limits, budget headroom.
6. **Operability & Rollback** — tested rollback command, feature flags with safe defaults, on-call ownership.

## Output Checklist
```markdown
## Deploy Checklist: [Service / Release]
**Date:** [YYYY-MM-DD] | **Deployer:** [Name] | **PRR Verdict:** [SHIP | WAIVER | HOLD]

### Pre-Deploy
- [ ] All tests passing (`npm test` and CI green; exact counts verified)
- [ ] Code reviewed and approved (`code-review`; zero open CRITICAL/HIGH findings)
- [ ] Branch hygiene verified (`git-guardrails`; no secrets, `.env*`, or `prd.json` staged)
- [ ] SRE 6-Pillar PRR evaluated (any `WAIVER` has owner + expiration date)
- [ ] DB migrations tested & backward-compatible (if applicable)
- [ ] Feature flags default-safe and rollback plan tested

### Deploy
- [ ] Deploy to staging and run critical smoke tests
- [ ] Canary/staged rollout to production
- [ ] Monitor error rates, logs, and P95/P99 latency for 15 minutes
- [ ] Verify critical user flows end-to-end

### Post-Deploy
- [ ] Confirm metrics nominal; update `CHANGELOG.md` (`changelog-and-doc-sync`) & `State.md`
- [ ] Notify stakeholders; close related tasks

### Rollback Triggers
- Error rate > [X]% | P95/P99 latency > [X]ms | Critical flow fails
```

## Non-Use Conditions
- Do NOT execute direct pushes to protected branches (use `git-guardrails` PR flow).
- Use `ui-release-gate` for frontend-only visual/WCAG/CWV release verification.
