---
name: code-review
description: >-
  Review code changes for security, performance, correctness, error handling, test integrity, comments, and type design. Trigger with a PR URL/diff or pre-merge audit; not for automated CodeRabbit remediation loops (use coderabbit-remediate).
---

# Code Review

Structured clean-context pre-merge review aligned with `GEMINI.md`, `.coderabbit.yaml`, and workspace guardrails. For post-PR automated CodeRabbit comment remediation, use `coderabbit-remediate`. For live browser UI visual/flow QA, pair with `ui-review` (or `ui-auditor`).

## Workflow
1. Determine scope (`git diff`, staged changes, PR diff, or specified files).
2. Read modified files and check affected callers/callees in `.antigravity/graph.json`.
3. Apply core dimensions plus specialized lenses below.
4. Filter aggressively: **only report issues with Confidence >= 80** (skip speculative nitpicks and unrelated pre-existing issues).
5. Group actionable findings by severity and finish with a clear Google Engineering Practices approval verdict (approve when change improves overall code health with zero `CRITICAL`/`HIGH` defects).

## Core Review Dimensions
- **Security**: Injection (SQL, shell, XSS), path traversal, auth/authz flaws, secrets, SSRF, insecure deserialization, ReDoS. For auth/security-sensitive diffs, trigger `security-review` (`../../references/security-checklists.md`).
- **Performance**: N+1 queries, unnecessary allocations, O(n²) hot paths, missing indexes, unbounded loops/queries, resource leaks.
- **Correctness**: Edge cases (null/empty/overflow), off-by-one errors, race conditions, state corruption, contract mismatches.
- **Maintainability**: Naming clarity, Cyclomatic Complexity (<= 10 per `.coderabbit.yaml`), Cognitive Complexity (> 15 hotspot flag), single responsibility, duplication.

## Specialized Review Lenses
- **Silent Failures & Error Handling**: Flag empty `catch` blocks, broad catches swallowing unexpected errors, unjustified fallbacks, missing context, or silent default returns on failure.
- **Test Integrity / Anti-Reward-Hacking (`PASS`/`FAIL`)**: Explicitly verify modified tests were NOT deleted, skipped, weakened, or fixture-altered to hide broken behavior, and no blanket linter ignores or hardcoded `exit(0)` bypasses were added.
- **Comment Accuracy**: Verify modified/added comments match actual behavior, signatures, and edge cases; flag rot-prone comments and comments restating obvious code.
- **Test Coverage Gaps**: Focus on behavioral coverage, negative cases, and edge conditions. Rate missing tests 1–10 (9–10 = data loss/security/crash risk; 7–8 = user-facing bug risk).
- **Type Design & Invariants**: Rate 1–10 on **Encapsulation**, **Invariant Expression**, **Invariant Usefulness**, and **Invariant Enforcement**.

## Confidence & Severity Alignment (`../../references/structured-output-schemas.md`)
- **90–100 (`CRITICAL` / `BLOCKER`)**: Verified bug, security flaw, test tampering, silent failure, or `GEMINI.md`/ADR violation.
- **80–89 (`HIGH` / `MEDIUM`)**: High-confidence logic, complexity, missing test, or maintainability issue worth fixing before merge.
- **< 80 (`NIT`)**: Omit unless user asks for polish suggestions.

## Verification & Output Format
Verify every cited `file:line` against live code and confirm whether relevant tests passed.

```markdown
## Code Review: [PR / branch / file scope]

### Summary
[1–2 sentence overview + Test Integrity Check: PASS | FAIL]

### Critical Issues (Confidence 90–100 / CRITICAL)
- [lens] `path/to/file:line` (Confidence: XX) — [issue] → [concrete fix]

### Important Issues (Confidence 80–89 / HIGH|MEDIUM)
- [lens] `path/to/file:line` (Confidence: XX) — [issue] → [concrete fix]

### Strengths
- [Concise positive observations]

### Verdict
[Approve | Request Changes | Needs Discussion]
```

## Non-Use Conditions & Handoffs
- Chain `simplify` after review passes if unnecessary complexity remains.
- Do NOT use for automated CodeRabbit URL ingestion (`coderabbit-remediate`) or dedicated OWASP/ASVS audits (`security-review`).
