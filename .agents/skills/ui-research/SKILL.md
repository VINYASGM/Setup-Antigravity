---
name: ui-research
description: >-
  Evidence-based UX research: JTBD, user journeys, pain points, competitive teardowns, and ranked UX gaps. Use before designing or redesigning; not for sitemaps (information-architecture) or visual styling (ui-design).
disable-slash-command: false
---

# UX Research Skill

## Purpose
Establish an evidence-grounded understanding of users, tasks, friction points, and product constraints so downstream IA, visual design, and engineering solve real usability problems rather than guessed requirements.

## Invocation
- Autonomous when user tasks, journeys, UX gaps, or competitive analysis are requested.
- Explicit slash command: `/ui-research [product, feature, URL, or codebase path]`.
- For ambiguous greenfield briefs, recommend running `/grill-me` first.

## Required Inputs
- Product goal or feature brief (or existing repository/URL to inspect).
- Any existing user feedback, analytics, support tickets, or competitor references (optional; never fabricated if absent).

## Execution Procedure
- [ ] **1. Inspect Existing Context:** Read repository README, routes, existing flows, and `DESIGN.md` (if present). Separate what is verified from what is unknown.
- [ ] **2. Define User Objectives (Jobs-to-be-Done):** List 1–3 primary user roles and concrete tasks each must complete, noting frequency (daily power tool vs. occasional transaction) and stakes (reversible vs. financial/destructive).
- [ ] **3. Map Real-World Usage Constraints:** Document expected devices (4 GB RAM budget Android vs. desktop), network conditions (intermittent mobile vs. office broadband), input modalities (one-handed touch, keyboard-only, screen reader), and environmental distractions.
- [ ] **4. Map Critical User Journeys:** For each core task, map: `Entry Trigger -> Steps -> Decision Points -> Friction/Failure Modes -> Success Confirmation`.
- [ ] **5. Analyze Competitors or Current Flow (If Applicable):** Inspect live flows via built-in browser or `/browser` (when URLs are permitted) or analyze repo screens. Capture concrete interaction friction—not vague aesthetic opinions.
- [ ] **6. Identify UX Gaps & Priorities:** Rank discovered usability gaps by `User Impact × Frequency` (P0 blockers, P1 high-friction, P2 polish).
- [ ] **7. Build Personas Only When Justified:** Create lightweight behavioral archetypes only when distinct user groups have conflicting workflow needs (e.g., first-time buyer vs. high-volume admin). Skip decorative fictional bios.
- [ ] **8. Surface Open Questions:** Explicitly separate verified insights from assumptions and list unresolved product questions that block confident design.

## Relevant Skills
- **Upstream / Built-in Pairing:** `/grill-me` (structured scoping interview before research).
- **Downstream Handoffs:** `information-architecture` (route/navigation design), `ui-design` (visual direction), `ui-new-product` (full greenfield pipeline), `ui-refactor` (brownfield triage).

## Decision Criteria
- Skip personas for single-role utility tools; use Jobs-to-be-Done statements instead.
- Prioritize behavioral evidence (task steps, error recovery, cognitive load, latency) over demographic trivia.
- Flag uncertainty instead of inventing pricing tiers, SLA claims, or user behavior metrics.

## Gotchas
- **Trap:** Writing generic marketing personas ("Sarah, 32, likes coffee"). **Fix:** Document only task frequency, domain expertise, device/accessibility constraints, and failure tolerance.
- **Trap:** Jumping into wireframes or CSS before identifying the user's primary task. **Fix:** Complete the UX Research Brief first and hand off cleanly.

## Expected Outputs
A concise, structured UX Research Brief (saved as a Markdown artifact or `docs/ux-research.md` when requested) containing:
- Verified Product Context & Constraints (Device/Network/Accessibility)
- Primary User Tasks (JTBD) & Behavioral Archetypes (only if warranted)
- Critical User Journey & Friction Map
- Ranked UX Gaps (P0 / P1 / P2)
- Explicit Assumptions & Open Questions

## Validation & Completion Criteria
- Every finding is labeled as Observed/Verified or Assumed.
- Zero fabricated statistics, quotes, or testimonials appear anywhere in the brief.
- At least one primary user journey covers error and edge-case recovery, not just the happy path.
- Clear handoff inputs are ready for `/information-architecture` or `/ui-design`.

## Non-Use Conditions
- **Do NOT Use When:** Designing sitemaps (`information-architecture`) or setting visual styling (`ui-design`).
