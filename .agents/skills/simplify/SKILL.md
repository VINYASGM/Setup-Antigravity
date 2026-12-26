---
name: simplify
description: >-
  Post-implementation complexity reduction and behavior-preserving refactoring (clone triage, cognitive complexity, Tidy First? separation). Use for behavior-preserving refactors or post-change cleanup; not for debt audits (tech-debt).
---

# Simplify & Behavior-Preserving Refactoring

Operationalizes **Rule 2: Simplicity First**. Guarantees code stops at the minimum clean implementation — nothing speculative, nothing premature.

## The Iron Law
> **Minimum code that solves the problem. If you write 200 lines and it could be 50, rewrite it.**

## Precondition for Legacy / Untested Code
Before refactoring untested existing code, ensure **characterization tests** exist (`regression-and-failure-triage`). Separate **structural commits** (Tidy First?: behavior-preserving) from **behavioral commits** (`git-guardrails`).

## 6-Point De-Bloating & Design Audit
1. **Strip Single-Use Abstractions:** Inline single-call helpers, wrappers, or classes unless separation is needed for clarity or unit testing.
2. **Eliminate Speculative Flexibility:** Remove unrequested config flags, extra parameters, or "just-in-case" extension hooks (YAGNI).
3. **Remove Impossible-Scenario Defensiveness:** Remove fallback branches for states prevented by upstream contracts/types (keep fail-closed boundary validation).
4. **Triage Clones & Cognitive Complexity:** Flag Cognitive Complexity **> 15** (Cyclomatic **> 10** per `.coderabbit.yaml`). For clones: Types 1–2 (exact/renamed) → extract helper only if ≥ 3 real uses or shared invariant; Types 3–4 (near/semantic) → evaluate whether coupling cost exceeds duplication.
5. **Senior Engineer Sanity Check:** Apply SOLID/existing patterns only where they reduce real coupling — never add layers for single-use code.
6. **Verify Behavior Preserved:** Re-run `npm test` (or stack verification commands in `../../references/verification-commands.md`).

## Output & Non-Use Conditions
- **Output:** Summary of simplified paths, removed speculative bloat, before/after line or complexity delta, and exact test verification command + exit code.
- **Related Skills:** `surgical-edits` (tight edit scope), `code-review`, `tech-debt`, `regression-and-failure-triage`.
- **Do NOT Use When:** Adding new features (`feature-dev`), auditing debt without modifying code (`tech-debt`), or doing repository-wide dead-file removal (`reference-verified-cleanup`).
