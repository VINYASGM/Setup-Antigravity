# Structured Output & Handoff Schemas (Shared Reference)

Load **only for orchestrated multi-wave handoffs** (when outputs feed downstream waves or `git-guardrails` / `parallel-dev-orchestrator`). For direct single-skill user replies, prefer concise Markdown citing `path:line` and verification output — do NOT load or emit this JSON envelope unnecessarily. *(For multi-branch contributor completion and wave integration reports, see `parallel-dev-orchestrator`.)*

## 1. Standard Skill Execution Report

```json
{
  "skill_id": "<skill-name>",
  "status": "COMPLETE | COMPLETE_WITH_LIMITATIONS | BLOCKED | ESCALATION_REQUIRED",
  "scope_summary": "<1-2 sentence summary of task and inspected scope>",
  "verified_facts": [
    {"claim": "<fact>", "evidence": "<path:line or command+exit_code>"}
  ],
  "assumptions_or_unknowns": ["<explicitly labeled inference or missing input>"],
  "changes_made": [
    {"path": "<relative/path>", "change_type": "created|modified|deleted", "reason": "<why>"}
  ],
  "verification_results": [
    {"check": "<build|typecheck|lint|test|scan|manual>", "command": "<exact cmd or N/A>", "exit_code": 0, "status": "PASS|FAIL|UNVERIFIED", "summary": "<counts/details>"}
  ],
  "findings_or_tradeoffs": [
    {"id": "F1", "severity": "CRITICAL|HIGH|MEDIUM|LOW|NIT", "location": "<path:line>", "issue": "<concrete issue>", "recommendation": "<action>", "tradeoff": "<cost/risk>"}
  ],
  "git_handoff": null,
  "unresolved_risks_or_next_steps": ["<honest remaining gaps>"]
}
```

## 2. Git & Parallel Collaboration Handoff Packet

Workspace Git collaboration is owned by **`git-guardrails`** (single-branch workflow, Conventional Commits, protected-branch & sensitive-file safety) and **`parallel-dev-orchestrator`** (multi-branch worktrees, disjoint write scopes, wave integration, conflict resolution). Emit this packet whenever handing off to them:

```json
{
  "target_skill": "git-guardrails | parallel-dev-orchestrator",
  "requested_operation": "branch_setup | commit_checkpoint | worktree_isolation | wave_integration | conflict_resolution | pr_preparation",
  "change_classification": "behavioral | structural_refactor | mixed_split_required | docs_only | maintenance",
  "affected_files": ["<relative/paths>"],
  "protected_preexisting_dirty_files": ["<unrelated files observed in git status>"],
  "proposed_write_scopes": [
    {"unit_id": "<optional for parallel>", "owned_write_paths": ["<globs>"], "read_only_paths": ["<globs>"]}
  ],
  "verification_summary": "<exact commands passed / pending before merge>",
  "suggested_commit_or_pr_context": "<Conventional Commit intent; never stage prd.json or secrets>"
}
```

## 3. Severity Taxonomy (Reviews, Audits & Triage)

- **CRITICAL / BLOCKER:** Exploitable vulnerability, data loss/corruption, broken build/tests, fail-open authz, silent feature removal, or production outage risk. Must resolve before integration.
- **HIGH:** Significant bug, missing boundary/error handling, serious performance/scalability defect, WCAG Level A/AA blocker, or architecture-boundary violation.
- **MEDIUM:** Maintainability/complexity debt in active churn hotspots, missing edge-case test coverage, incomplete observability, or non-critical contract drift.
- **LOW:** Localized clarity improvement or minor hygiene gap with low blast radius.
- **NIT / OPTIONAL:** Purely educational or minor polish suggestion; never blocks approval.
