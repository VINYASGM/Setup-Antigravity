---
status: proposed # proposed | accepted | deprecated | superseded by ADR-NNNN | rejected
date: YYYY-MM-DD
deciders: "<names / roles>"
reversibility: "Type 1 (One-Way Door)" # or "Type 2 (Two-Way Door)"
---

# ADR-NNNN: <Short Decision Title Representing Problem & Chosen Solution>

> **Y-Statement Summary:** In the context of `<component / requirement>`, facing `<primary NFR / constraint>`, we decided for `<chosen option>` and neglected `<alternatives>`, to achieve `<primary benefit>`, accepting `<key trade-off>`.

## 1. Context and Problem Statement
<Describe the concrete engineering problem, affected components, and constraints in 2–4 sentences. Explicitly separate verified facts from assumptions.>

## 2. Decision Drivers
- <Driver 1 — e.g., p99 latency <200 ms>
- <Driver 2 — e.g., Monthly infrastructure budget <=$50>
- <Driver 3 — e.g., Support 4 concurrent parallel coding lanes>

## 3. Alternatives Considered
1. **<Option A — Chosen Option>**
2. **<Option B — Viable Alternative>**
3. **<Option C — Baseline / Do-Nothing Alternative>**

## 4. Decision Outcome & Rationale (Why This Approach Is Appropriate)
Chosen option: **<Option A>**, because <direct evidence-backed alignment with the top decision drivers>.

## 5. Why Alternatives Were Rejected (Pros and Cons)
### <Option A — Chosen>
- Good, because <benefit>
- Bad, because <accepted downside>

### <Option B — Rejected>
- Good, because <strength>
- Bad, because <decisive disqualifier or disproportionate cost/complexity>

### <Option C — Rejected>
- Good, because <simplicity/strength>
- Bad, because <concrete requirement violated>

## 6. Trade-Offs and Consequences
- **Positive:** <What becomes easier or safer>
- **Negative:** <What becomes harder, slower, or more expensive>
- **Neutral / Follow-Up:** <Operational practices or CI fitness functions now required>

## 7. What Could Go Wrong (Failure Modes & Mitigations)
| Failure Mode | Likelihood / Impact | Mitigation / Fallback |
| :--- | :--- | :--- |
| <Failure mode 1> | Med / High | <Concrete guardrail or tripwire> |

## 8. Validation Plan (How the Decision Can Be Validated)
- **Verification Mechanism:** <Load test, chaos test, CI fitness function, spike benchmark, or 30-day SLO review>
- **Reversal / Re-Evaluation Trigger:** <Measurable threshold that invalidates this ADR>
