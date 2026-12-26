# ADR-0007: UI/UX Engineering Toolkit Integration

- **Status**: Accepted
- **Date**: 2026-12-26
- **Authors**: Antigravity Agent & Workspace Owner
- **Tags**: #ui-ux #accessibility #design-system #performance #wcag-2-2

---

## Context & Problem Statement
AI-assisted frontend work frequently defaults to generic template layouts, misses WCAG 2.2 AA and dark-mode APCA contrast checks, ignores low-end mobile constraints (320–360 px, 4 GB RAM, Slow 4G), and skips live browser verification.

## Decision Drivers
- Keep existing workspace guardrails (`.agents/hooks.json`, `.agents/rules/knowledge-substrate.md`, 17 engineering skills) intact without overwriting.
- Maintain Windows 11 / Node.js compatibility with zero extra npm dependencies.
- Keep startup context overhead small via `glob` / `model_decision` rules and on-demand reference files.

## Decision Outcome
Integrate the **UI/UX Engineering Toolkit** directly into the workspace:
1. **Behavioral Standards**: Root `AGENTS.md` (17 UI/UX invariants) plus scoped rules `.agents/rules/ui-craft-standards.md` (`trigger: glob`) and `.agents/rules/design-decisions-protocol.md` (`trigger: model_decision`).
2. **14 Modular UI/UX Skills** in `.agents/skills/`: `ui-research`, `information-architecture`, `ui-design`, `design-system`, `responsive-design`, `accessibility-audit`, `frontend-ui`, `ui-performance`, `interaction-design`, `ui-review`, `ui-refactor`, `ui-polish`, `ui-new-product`, and `ui-release-gate` (total workspace suite: **31 skills**).
3. **2 Read-Only/Specialist Subagents** in `.agents/agents/`: `ui-auditor.md` and `design-token-architect.md` (omitting hardcoded `tools:` allowlists to avoid subagent hangs).
4. **6 On-Demand Reference Checklists** in `.agents/references/`: `ui-principles.md`, `accessibility-checklist.md`, `responsive-design-guide.md`, `performance-checklist.md`, `visual-quality-checklist.md`, and `design-tokens-dtcg-guide.md`.
5. **Cross-Platform Linter**: Implemented `scripts/ui-lint-hook.js` (Node.js port of `ui-lint-hook.sh`) for deterministic CLI and optional hook scanning; existing `.agents/hooks.json` is left untouched.
6. **Optional MCP Example**: Added `mcp_config.json.example` with Playwright, custom Chrome DevTools, and Figma Desktop MCP entries disabled by default.

## Positive Consequences
- Enforces WCAG 2.2 AA + APCA contrast, Baymard form UX, W3C DTCG 2025.10 tokens, Core Web Vitals budgets, and live browser QA.
- Runs natively on Windows PowerShell / Node.js with automated test coverage in `tests/test-hooks.js`.

## Tradeoffs
- `scripts/install-toolkit.sh` and `plugin.json` were intentionally omitted because the toolkit is installed directly in this workspace rather than packaged as a separate plugin repo.
- `scripts/ui-lint-hook.js` is invoked explicitly via CLI/skills until PostToolUse stdout override keys are opted into `.agents/hooks.json`.

## Invariants & Compliance Rules
1. Every `.agents/rules/*.md` file must use valid snake_case `trigger:` (`always_on`, `model_decision`, `glob`, or `manual`).
2. Every UI/UX skill folder under `.agents/skills/` must contain only `SKILL.md` with lowercase kebab-case `name`, `description`, `disable-slash-command: false`, and `## Relevant Skills`.
3. Never overwrite `.agents/hooks.json` or enable unverified MCP servers by default.
