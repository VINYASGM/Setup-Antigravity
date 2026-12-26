---
name: git-guardrails
description: >-
  Enforces safe Git hygiene: ephemeral branches, Conventional Commits, selective staging, protected-branch locks, and sensitive-file blocking (synced with branch-guard.js). Use for any single-branch Git operation; use parallel-dev-orchestrator for multi-branch worktrees.
---

# /git-guardrails: Safe Version Control

This skill enforces disciplined, risk-mitigated git hygiene for autonomous AI agents and pair programmers.

## Core Invariants
1. **Never Commit or Force-Push to Protected Branches**: All work must occur in dedicated non-protected branches (`feature/*`, `fix/*`, or orchestration lanes `contracts/*`, `unit/*`, `integrate/wave-*` under `parallel-dev-orchestrator`). Direct commits, pushes, deletions, and **all** force-push variants (including `--force-with-lease`) to protected branches (`main`, `master`, `prod`, `production`, `release/*`, `releases/*`, `stable/*`) are blocked by `.antigravity/scripts/branch-guard.js`.
2. **Conventional Commits**: Every commit message must follow the Conventional Commits specification with explicit scope and imperative mood.
3. **Atomic, Selective Staging**: Never run blind staging (`git add .` or `git add -A`) and never use `git add -f` on ignored files. Stage only the specific code, architecture, docs, and test files modified as part of the atomic task.
4. **Never Stage or Push Sensitive/Unwanted Files**: Keep `.env`, `.env.*`, keys/credentials (`*.pem`, `*.key`, `*credentials*.json`), local caches (`.antigravity/.cache/`, `graphify-out/`), scratch tests (`tests/temp/`, `tests/test-prd.json`, `*.local.test.*`), generated task lists (`prd.json`), and Obsidian workspace state out of Git. If a file is already tracked, untrack it with `git rm --cached <file>`.

---

## The Version Control Workflow

### Step 1: Branch Verification & Isolation
Before making changes or committing:
```bash
# Check current branch
git rev-parse --abbrev-ref HEAD

# If on main or master, create an ephemeral branch immediately:
git checkout -b feature/<feature-name>
# or
git checkout -b fix/<bug-name>
```

### Step 2: Selective File Staging
Inspect `git status` and stage only files that directly trace to the current task:
```bash
git status --short

# Stage specific files
git add path/to/changed/file.ts
git add tests/file.test.ts
```

### Step 3: Semantic Conventional Commit Authoring
Formulate commit messages following this structure:
```text
<type>(<scope>): <subject>

[optional body explaining motivation and context]

[optional footer, e.g. Closes #123]
```

#### Allowed Types:
* `feat`: A new user-facing feature or capability.
* `fix`: A bug fix.
* `test`: Adding or correcting automated tests.
* `refactor`: Code change that neither fixes a bug nor adds a feature.
* `docs`: Documentation only changes.
* `chore`: Maintenance, build tasks, configuration adjustments.

#### Example:
```bash
git commit -m "feat(auth): implement token verification interface and red-green tests"
```

### Step 4: Verification before Push
1. Ensure the workspace test suite passes: `npm test`.
2. Confirm branch-guard and lint-enforcer hooks succeed.
3. Push exclusively to the feature branch:
```bash
git push -u origin feature/<feature-name>
```

## Output, Verification & Collaboration Boundary
- **Output:** Branch name, staged file list (`git status --short`), commit message/SHA, `npm test` result, and push/PR target.
- **Related Skills:** For multi-contributor/multi-agent parallel worktrees, Wave 0 contracts, merge conflicts, and 4-level wave integration, hand off to `parallel-dev-orchestrator`.
- **Do NOT Use When:** Performing read-only Git inspections (`git status`, `git diff`, `git log`) alone.
