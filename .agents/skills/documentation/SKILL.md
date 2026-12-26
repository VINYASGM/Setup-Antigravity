---
name: documentation
description: >-
  Write and maintain code-verified READMEs, onboarding guides, runbooks, API/OpenAPI/C4 docs, and architecture docs using Diátaxis separation. Use for authoring/improving docs; use changelog-and-doc-sync for CHANGELOG.md and drift audits.
---

# Documentation Engineering

Write clear, code-verified technical documentation tailored to its audience. Keep workspace governance docs (`PRD.md`, `TRD.md`, `Architecture.md`, `ToDo.md`, `State.md`, `context.md`) and `docs/adr/` synchronized with code changes.

## On-Demand References
- **Diátaxis 4-Quadrant rules, Google Dev Docs Style, ADR conventions, drift-audit schema:** [documentation-and-adr-templates.md](../../references/documentation-and-adr-templates.md)
- **OpenAPI 3.1/3.2, AsyncAPI 3.0, GraphQL, Protobuf, C4 diagrams-as-code, why-focused code comments:** [api-and-architecture-docs-guide.md](../../references/api-and-architecture-docs-guide.md)

## Core Rules
1. **Diátaxis Mode Separation:** Never mix Tutorial, How-To Guide, Reference, and Explanation on the same page.
2. **Code-Verified Accuracy:** Derive CLI flags, schemas, endpoints, and defaults from live code/specs — never from memory. Execute runnable setup/quickstart commands when possible (mark `UNVERIFIED` if environment lacks tools).
3. **Google Developer Documentation Style:** Plain English, second person ("you"), active voice, present tense, sentence-case headings, ISO 8601 dates, identifiers in backticks.
4. **Link, Don't Duplicate:** Reference single sources of truth (e.g., `docs/adr/README.md`, `.antigravity/graph.json`, OpenAPI specs) instead of copying.

## Document Types
- **README / Onboarding:** Purpose, < 5 min quick start, config, testing (`npm test`), key modules from `.antigravity/graph.json`.
- **API / Contract Docs:** Spec-driven (OpenAPI/AsyncAPI/GraphQL/Protobuf) with auth, pagination, RFC 9457 errors, realistic examples.
- **Runbook:** Trigger conditions, prerequisites, numbered procedure, verification check, rollback steps, escalation.
- **Architecture Doc / ADR:** Mermaid C4 Level 1–2 diagrams (<= 15 nodes + legend). For formal decisions, use `architecture` (or `system-design-architect`) and record in `docs/adr/`.

## Verification, Output & Non-Use Conditions
- **Verify:** Check relative links, `#anchor` targets, Mermaid syntax, and runnable command outputs. Report exact files updated and verified/unverified commands.
- **Do NOT Use When:** Updating `CHANGELOG.md` or running a citation-backed drift audit (`changelog-and-doc-sync`), or designing a new system architecture (`system-design-architect`).
