---
name: system-design
description: >-
  Lightweight system design for services, APIs, data modeling, and scaling trade-offs. Use for quick HLD/LLD exploration; use system-design-architect for full 7-phase validated architecture specs, ADRs, contracts, and parallel work packages.
---

# System Design (Lightweight)

Design systems, services, and component boundaries quickly with explicit assumptions and trade-offs. For full 7-phase validated blueprints, 7-point Type 1 ADRs, contract templates, diagram-to-spec parity checks, and parallel work-package DAGs, escalate to `system-design-architect`.

## Pre-Flight Checks
- Inspect `.antigravity/graph.json` for existing modules and dependency edges before introducing new components.
- Check `docs/adr/` for accepted constraints. Record major commitments via `architecture` (or `system-design-architect`).

## Framework
1. **Requirements:** Functional behaviors + non-goals; measurable NFRs (scale, latency, availability, security, cost); team/stack/timeline constraints.
2. **High-Level Design:** Mermaid component diagram, data flow from entry to persistence, interface boundaries (hand off to `design-an-interface`), storage/state choices.
3. **Deep Dive:** Data model, endpoint/contract design (RFC 9457 errors), caching/queues/events, timeouts/retries/idempotency.
4. **Scale & Reliability:** Load estimates & bottlenecks (see `performance-debugging/references/scalability-and-optimization.md` for USL / Little's Law), scaling strategy, failover, observability.
5. **Trade-Off Analysis:** Complexity, cost, familiarity, delivery time, maintainability, and explicit assumptions to revisit.

## Verification, Output & Non-Use Conditions
- **Output:** Concise design doc with Mermaid diagram, matching component IDs, explicit facts vs. assumptions, trade-off table, and concrete next steps (ADR or `design-an-interface`).
- **Do NOT Use When:** The design is high-risk, multi-module, or feeds parallel coding-agent worktrees (use `system-design-architect`).
