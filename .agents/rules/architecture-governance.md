---
trigger: model_decision
description: Enforces architecture-first discipline before multi-module implementation, schema changes, API changes, or parallel agent worktrees.
---

Before implementing a new service, multi-module feature, breaking database migration, public API contract, or parallel Git worktree fan-out:
1. Invoke `system-design-architect` (or delegate to `principal-architect`) to establish ADRs in `docs/adr/`, boundary contracts, and disjoint work packages.
2. Follow `git-guardrails` and `parallel-dev-orchestrator` for branch/worktree isolation: land frozen Wave 0 contracts on a dedicated contract branch (never commit directly to `main`/`master`). Never edit frozen shared contract files inside a parallel feature worktree.
3. Run `python .agents/skills/system-design-architect/scripts/validate_architecture.py` (use `python3` on POSIX hosts where `python` is absent) on generated architecture docs, ADRs, and work packages before starting implementation.
