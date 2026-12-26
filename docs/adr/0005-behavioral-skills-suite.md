# ADR-0005: Comprehensive Behavioral Skills Suite (Workflow & Cognitive Discipline)

- **Status**: Accepted
- **Date**: 2026-12-25
- **Authors**: Antigravity Agent & System Architects
- **Tags**: #behavioral-skills #tdd #to-prd #simplify #surgical-edits #think-first #git-guardrails #code-review #feature-dev

---

## Context & Problem Statement
While lifecycle hooks provide deterministic safety boundaries on shell commands and git commits, autonomous coding agents require explicit behavioral runbooks to govern both:
1. **Delivery Workflows**: How requirements are broken down, contracts defined, tests written, and code committed.
2. **Cognitive Discipline**: Preventing unstated assumptions, premature complexity, collateral blast radius, and unverified execution loops.

---

## Decision Outcome
Install a unified, Antigravity-native 17-skill suite in `.agents/skills/` (each folder containing only a clean `SKILL.md` with valid YAML frontmatter, no third-party plugin boilerplate) divided into four complementary layers:

### Layer 1: Workflow & Delivery Skills
* **`to-prd`**: Requirements formalization — translates natural language prompts into atomic `prd.json` task lists with binary acceptance criteria.
* **`design-an-interface`**: Contract-first design — mandates strict typing, schema, and API boundary definitions before writing implementation bodies.
* **`tdd`**: Red-Green-Refactor enforcement — prohibits authoring production code without an automated failing test first.
* **`git-guardrails`**: Safe version control — enforces Conventional Commits, selective staging, and isolation in ephemeral feature branches (`feature/*`, `fix/*`).
* **`feature-dev`**: End-to-end 7-phase feature workflow composing graph-grounded codebase exploration (`.antigravity/graph.json`), clarifying questions, architecture options, TDD, and review.

### Layer 2: Cognitive Discipline Skills (Operationalizing Core Rules)
* **`think-first`** (Rule 1: Think Before Coding): States assumptions explicitly, surfaces trade-offs, presents alternative interpretations, and halts on ambiguity.
* **`simplify`** (Rule 2: Simplicity First): Post-implementation complexity reduction, eliminating single-use helpers, speculative flexibility, and defensive code for impossible cases.
* **`surgical-edits`** (Rule 3: Surgical Changes): Zero adjacent collateral damage, matching existing style, cleaning up only owned orphans, and verifying 100% diff traceability.

*(Note: `goal-driven-dev` was intentionally removed; `grill-me` is excluded because interactive interview planning is built natively into Antigravity slash commands.)*

### Layer 3: Review Gate & Remediation Skills
* **`code-review`**: Unified pre-merge review with confidence filtering (>= 80) and specialized lenses for security, performance, correctness, silent failures, comment accuracy, test-gap ratings, and type-design invariants.
* **`coderabbit-remediate`**: Automated post-PR remediation pass ingesting CodeRabbit findings into `prd.json` (see [[0006-coderabbit-review-gates-remediation|ADR-0006]]).

### Layer 4: Engineering & Operations Skills
* **`architecture`**: ADR creation and evaluation aligned with `docs/adr/README.md`.
* **`system-design`**: Requirements gathering, component/data modeling, scalability, and trade-off analysis.
* **`debug`**: Reproduce → isolate → diagnose → fix loop paired with `tdd` regression tests.
* **`testing-strategy`**: Testing pyramid, component strategy, and coverage prioritization.
* **`tech-debt`**: Debt categorization and `(Impact + Risk) x (6 - Effort)` prioritization.
* **`documentation`**: README, API docs, runbooks, architecture docs, and onboarding guides.
* **`deploy-checklist`**: Pre-deploy, deploy, post-deploy, and rollback trigger verification.

*(Third-party Claude plugin directories `serena/`, `pr-review-toolkit/`, and `feature-dev/` plugin boilerplate were removed; high-value review lenses were folded into `code-review`, and `feature-dev` was converted into a concise Antigravity `SKILL.md`.)*

---

## Invariants & Compliance Rules
1. Every skill directory under `.agents/skills/` must contain only `SKILL.md` with YAML frontmatter `name` matching the directory name and a clear `description`.
2. Skills must remain Antigravity-native with no dead external references (`CONNECTORS.md`, `~~` placeholders, `$ARGUMENTS`, `@$1`, `CLAUDE.md`, or foreign plugin schemas).
3. Feature delivery adheres to the Delivery Workflow (`to-prd` -> `design-an-interface` -> `tdd` -> `git-guardrails`) and Cognitive Discipline (`think-first` -> `surgical-edits` -> `simplify`).
4. No code may be committed if it contains speculative configurability or single-use abstractions that violate the `simplify` audit.
