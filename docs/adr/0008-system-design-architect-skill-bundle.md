# ADR-0008: System Design Architect 24-File Skill Bundle & Ecosystem Wiring

- **Status**: Accepted
- **Date**: 2026-12-26
- **Authors**: Antigravity Agent & Workspace Owner
- **Tags**: #architecture #system-design #skills #validation #multi-agent

---

## Context & Problem Statement
The workspace already provides concise single-file skills for `architecture`, `system-design`, and `parallel-dev-orchestrator`. Complex greenfield architectures, brownfield audits, 7-point MADR 4.0 ADRs, database/API/component contract specs, and multi-agent Wave 0 partitioning benefit from a comprehensive, progressively-disclosed skill bundle with deterministic validation (`validate_architecture.py`), without removing or breaking the existing 32 skills.

## Decision Drivers
- Keep all 32 existing skills (including `architecture`, `system-design`, and `parallel-dev-orchestrator`) intact.
- Keep `SKILL.md` compact (~140 lines / <=24 KB) with one-level-deep relative references (`references/`, `templates/`, `examples/`, `scripts/`) per the Agent Skills standard.
- Add zero external Python/Node dependencies (Python 3.9+ stdlib only for `validate_architecture.py`).
- Preserve existing workspace custom-agent safety convention from [[0007-ui-ux-engineering-toolkit|ADR-0007]] (omit hardcoded `tools:` allowlists in `.agents/agents/*.md`).

## Considered Options
1. **Install `system-design-architect` alongside existing 32 skills (Chosen)** — Adds the full 24-file bundle, `principal-architect.md`, and `architecture-governance.md` with zero disruption to existing workflows.
2. **Replace `architecture` and `system-design`** — Would break existing skill links, `tests/test-hooks.js` expectations, and lightweight ADR/design quick paths.
3. **Install only `SKILL.md` + `validate_architecture.py`** — Loses progressive-disclosure references, synchronized templates, and worked exemplars.

## Decision Outcome
Chosen Option: **Option 1** — Install the full 24-file `system-design-architect` skill bundle at `.agents/skills/system-design-architect/` (total workspace suite: **33 skills**) plus optional ecosystem wiring:
1. **24-File Structured Bundle**: `SKILL.md` (manifest, 7-phase workflow, entrypoint decision tree), `scripts/validate_architecture.py` (bundle, work-package DAG, 7-point ADR, and Mermaid parity checks), 11 domain reference modules in `references/`, 8 artifact templates in `templates/`, and 3 worked exemplars in `examples/`.
2. **Minor Normalization Fixes**: Converted `SKILL.md` frontmatter `description` to a single-line YAML string for compatibility with both `validate_architecture.py` and `tests/test-hooks.js`, repaired a copy/paste line break in `templates/database-design.md` (`erDiagram` cardinality arrows), and omitted the hardcoded `tools:` allowlist in `.agents/agents/principal-architect.md` per ADR-0007.
3. **Workspace Rule**: Added `.agents/rules/architecture-governance.md` (`trigger: model_decision`) referencing `python3` / `python` execution on Windows.
4. **Test Suite Update**: Updated `tests/test-hooks.js` to allow the structured 24-file layout specifically for `system-design-architect` while preserving the single-file invariant for the other 32 skills, and added live Python validator assertions.

### Positive Consequences
- Adds deterministic mechanical gates for Mermaid-to-spec parity, 7-point ADRs, and disjoint 9-part parallel work packages.
- Provides progressive-disclosure depth without bloating always-on prompt context.
- Retains full backward compatibility with all 32 pre-existing skills.

### Negative Consequences / Tradeoffs
- Introduces intentional overlap with lightweight `architecture`, `system-design`, and `parallel-dev-orchestrator` skills; `system-design-architect` serves as the comprehensive/validated tier while existing skills remain available for quick workflows.
- `scripts/validate_architecture.py` requires Python 3.9+ (`python` on Windows; `python3` may resolve to a Microsoft Store stub on some Windows machines).

## Invariants & Compliance Rules
1. `.agents/skills/system-design-architect/` must keep all 24 files at most one directory level below `SKILL.md` (`scripts/`, `references/`, `templates/`, `examples/`).
2. `python scripts/validate_architecture.py skill-bundle .agents/skills/system-design-architect` must exit `0` with zero errors.
3. `.agents/agents/principal-architect.md` must omit hardcoded `tools:` allowlists (consistent with ADR-0007).
4. The other 32 skill directories under `.agents/skills/` must continue to contain only `SKILL.md`.
