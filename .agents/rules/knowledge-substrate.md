---
trigger: model_decision
description: Detailed workflow for querying .antigravity/graph.json, aligning with Obsidian ADRs in docs/adr/, and refreshing AST topology after code modifications.
---

# Knowledge Substrate & Topology Refresh Workflow

This workspace mounts `.antigravity/graph.json` and `docs/` as persistent knowledge sources (see `GEMINI.md` for the always-on summary).

## Rules for Feature Planning & Code Modification

1. **Topological Graph First**:
   - Before proposing changes, declaring dependencies, or modifying existing modules, query `.antigravity/graph.json` to inspect ground-truth AST relationships (callers, callees, symbol exports, imports).
   - Invoke `npm run graphify` to inspect or update community clusters.
   - **Do NOT hallucinate dependency chains or invent module relationships.** If an edge does not exist in `.antigravity/graph.json`, verify against live files before assuming it exists.

2. **Obsidian Architecture Decision Records (ADRs)**:
   - Consult `docs/adr/` before deciding on new architectural patterns, schemas, or invariants:
     - [[0001-memory-substrate-graphify-obsidian|ADR-0001]] — Memory Substrate (Graphify + Obsidian)
     - [[0002-antigravity-lifecycle-hooks|ADR-0002]] — Lifecycle Safety & Quality Guardrails
     - [[0003-adr-specification-and-invariants|ADR-0003]] — ADR Standards & Invariants
     - [[0004-antigravity-knowledge-injection|ADR-0004]] — Knowledge Injection & Anti-Hallucination Policy
     - [[0005-behavioral-skills-suite|ADR-0005]] — Behavioral Skills Suite
     - [[0006-coderabbit-review-gates-remediation|ADR-0006]] — CodeRabbit Review Gates & Remediation
     - [[0007-ui-ux-engineering-toolkit|ADR-0007]] — UI/UX Engineering Toolkit
     - [[0008-system-design-architect-skill-bundle|ADR-0008]] — System Design Architect 24-File Bundle
     - [[0009-ecosystem-refactoring-and-context-optimization|ADR-0009]] — Ecosystem Refactoring & Context Optimization
   - Record any new major architectural commitment as a new ADR in `docs/adr/` following `docs/adr/README.md`.

3. **Incremental Graph Refresh**:
   - After completing code modifications, refresh codebase topology via `npm run graphify -- --output .antigravity/graph.json --obsidian docs/architecture` so downstream agents operate on updated AST context.
