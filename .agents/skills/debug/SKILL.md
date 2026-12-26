---
name: debug
description: >-
  Scientific debugging: reproduce, minimize, isolate cause-effect chain, diagnose, and regression-test. Trigger on bugs, errors, or regressions (pair with security-review for auth bugs); not for new features (feature-dev) or flaky tests (regression-and-failure-triage).
---

# Debug & Root-Cause Analysis

Systematic scientific debugging to isolate root causes and ship minimal, regression-tested fixes. Consult `../../references/debugging-and-profiling-matrix.md` for cause-effect modeling, resolver checks, tracing, and profiling playbooks.

## 4-Step Loop
1. **REPRODUCE & MINIMIZE**: Confirm expected vs. actual behavior and exact error text/stack trace. Minimize the trigger (smallest input/config/command reproducing the failure reliably).
2. **ISOLATE**: Narrow the failing path using `.antigravity/graph.json`, `git log -n 10 --oneline`, `git diff`, or `git bisect` (read-only) for regressions. Map the **defect → infection → failure** chain before editing code.
3. **DIAGNOSE**: Form falsifiable hypotheses and test them with targeted reads/logs/checks until the root cause is verified (not merely the symptom).
4. **FIX & VERIFY**: Work on a non-protected branch (`git-guardrails`). Write a failing regression test first (`tdd` / `regression-and-failure-triage`), apply the minimal fix (`surgical-edits`), and re-run `npm test` (or stack verification commands from `../../references/verification-commands.md`).

## Guardrails
- **Bounded 3-retry cap:** After 3 consecutive failed repair attempts on the same error, STOP, present exact diagnostics and tested hypotheses, and escalate.
- Never mask a bug by loosening assertions, swallowing exceptions, or adding blanket ignores.

## Output Format
```markdown
## Debug Report: [Issue Summary]
### Reproduction & Minimal Trigger
- **Expected / Actual:** [...]
- **Minimal Steps:** [...]
### Root Cause (Defect → Infection → Failure)
[Verified cause citing `file:line`]
### Fix & Verification
[Minimal change + exact regression test command and exit code]
### Prevention
[Guard/invariant/test preventing recurrence]
```

## Related Skills & Non-Use Conditions
- **Specialists:** `build-and-dependency-debugging` (compile/type/lockfile), `boundary-debugging` (HTTP/SQL `EXPLAIN`/SSR), `performance-debugging` (latency/CPU/memory), `regression-and-failure-triage` (flaky tests).
- **Do NOT Use When:** The task is greenfield feature development (`feature-dev`) or pure Git merge conflict resolution (`parallel-dev-orchestrator`).
