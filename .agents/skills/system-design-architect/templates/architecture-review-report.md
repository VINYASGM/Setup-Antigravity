# Architecture Review & Audit Report: <Repository / System Name>

- **Audit Date:** YYYY-MM-DD | **Commit / Branch Audited:** `<sha>`
- **Audit Scope:** Full System | Module Audit | Pre-Release Phase 7 Drift Check
- **Overall Architectural Verdict:** Healthy | Targeted Refactor Needed | Incremental Modernization (Strangler Fig / Branch by Abstraction) | High-Risk Remediation Required

## 1. Reconstructed As-Is Architecture
```mermaid
C4Container
  title As-Is Container Map — <System Name>
  Container(app, "<Observed App>", "<Tech>", "<Observed Role>")
  ContainerDb(db, "<Observed DB>", "<Tech>", "<Observed Role>")
  Rel(app, db, "Queries", "SQL")
```
- **Observed Patterns & Boundaries:** <Actual architecture discovered in code vs. intended design>
- **Hidden / Implicit Dependencies Discovered:** <Shared DB tables, temporal coupling, global mutable state>

## 2. Behavioral & Structural Health Signals
- **High-Interest Hotspots (High Churn x High Complexity):** <Top 3–5 files/modules from Git history>
- **Coupling & Cohesion Anomalies:** <Circular imports, Zone-of-Pain modules, cross-module DB leakage>
- **Knowledge / Bus-Factor Risks:** <Complex critical paths with single or departed owners>

## 3. Architectural Strengths (Preserve These)
- <Explicitly document what works well so remediation does not break healthy parts>

## 4. Triaged Findings (4-Tier Classification)

### Tier 1 — Actual Architectural Problems (Act Now)
| ID | Component / Files | Evidence & Root Cause | Impact (Security / SLO / Velocity) | Targeted Remediation |
| :--- | :--- | :--- | :--- | :--- |
| `F-01` | | | | |

### Tier 2 — Potential Future Problems (Monitor with Tripwires)
| ID | Component | Current Margin | Explicit Tripwire Threshold | Deferred Action When Triggered |
| :--- | :--- | :--- | :--- | :--- |
| `F-02` | | | | |

### Tier 3 — Acceptable Trade-Offs (Document & Leave Alone)
- <Pragmatic compromises appropriate to current team size, traffic, or budget>

### Tier 4 — Subjective Preferences (Excluded from Action Plan)
- <Stylistic observations explicitly marked non-blocking>

## 5. Incremental Remediation Roadmap (No Unjustified Rewrites)
- **Chosen Strategy:** Targeted Refactor | Branch by Abstraction | Strangler Fig (justify why a full rewrite is rejected or, if small/frozen, why justified).
- **Phase A (Immediate Risk Burn-Down — 1–2 Weeks):** <Tier 1 security/reliability fixes>
- **Phase B (Hotspot Stabilization & Fitness Functions — 2–6 Weeks):** <Boundary linters, contract tests, hotspot extraction>
- **Phase C (Evolutionary Runway):** <Tripwire monitoring & phased modernization>
