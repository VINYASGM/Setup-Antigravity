---
name: build-and-dependency-debugging
description: >-
  Diagnoses compilation, typecheck, bundler, linker, and lockfile/peer-dependency conflicts. Use for broken builds or resolver failures; not for Git merge conflicts (use parallel-dev-orchestrator).
---

# Build, Compilation & Dependency Conflict Resolution

## 1. Purpose
Resolve build, compiler, typechecker, bundler, and package-dependency resolution failures at their root cause without resorting to unsafe bypass flags (`--force`, `--legacy-peer-deps`, `@ts-ignore`, disabling lints) or deleting lockfiles blindly.

## 2. Invocation Conditions
- Compilation, typechecking, transpilation, bundling, linking, or code-generation errors.
- Package manager resolution failures (`ERRESOLVE`, PubGrub unsatisfiable constraints, duplicate crate/JAR conflicts, toolchain version mismatches).

## 3. Inputs, Outputs & Prerequisites
- **Required Inputs:** Exact failing build/install command and full error output (preserving the *first* root error, not just cascading tail noise); repository root.
- **Expected Outputs:** Diagnosed root cause (first failing compiler/resolver constraint), minimal clean fix (manifest/config/code), lockfile diff audit, and clean-room rebuild verification.
- **Prerequisites:** Only when runtime/toolchain pins or lockfile owner are unknown, run `codebase-analysis`; check `git status --short`. Load `GEMINI.md`, `../../references/stack-detection-matrix.md`, and `../../references/debugging-and-profiling-matrix.md` (Section 2).

## 4. Execution Procedure
1. **Verify Environment & Toolchain Parity First:** Compare local tool versions (`node`, `python`, `go`, `rustc`, `java`, `dotnet`, package manager) against repo version pins (`.nvmrc`, `engines`, `requires-python`, `go.mod`, `rust-toolchain.toml`, CI config). Eliminate stale build caches before diagnosing phantom errors.
2. **Isolate the First Root Error (Build/Compile Track):**
   - Read compiler/typechecker diagnostics **top-down**—fix the earliest syntax, import, type-definition, or codegen error first, because later errors are frequently cascades.
   - Distinguish missing generated artifacts (OpenAPI/Prisma/Protobuf), circular imports, tsconfig/classpath boundary leaks, and ABI/toolchain mismatches.
3. **Trace the Dependency Graph (Conflict Track):**
   - Use native resolver introspection (`../../references/debugging-and-profiling-matrix.md` Section 2): `npm explain <pkg>`, `pnpm why <pkg>`, `uv tree --invert --package <pkg>`, `cargo tree -i/-d`, `go mod why -m` / `go list -m all`, `mvn dependency:tree -Dincludes=...`, `./gradlew dependencyInsight`.
   - Read PubGrub / `ERRESOLVE` derivation chains **bottom-up** to pinpoint the exact two incompatible constraint paths.
4. **Apply Cleanest Root Fix (Strict Hierarchy):**
   - Prefer aligning incompatible direct dependency ranges or upgrading the lagging parent dependency.
   - If a transitive dependency has a broken upper bound or CVE, use a documented, scoped constraint/override (`overrides`, `pnpm.overrides`, `constraint-dependencies` / `override-dependencies`, Maven BOM) ONLY after verifying compatibility via tests.
   - Never hand-edit lockfiles; always regenerate via the native package manager and **audit the lockfile diff** for unintended downgrades (CVE regressions) or unfamiliar packages.
5. **Confirm Clean-Room Build & Tests:** Run strict frozen install (`npm ci`, `pnpm install --frozen-lockfile`, `uv sync --locked`, `cargo check --locked`) followed by full clean build, typecheck, and test suite.

## 5. Decision-Making Rules
- **IF** conflict is caused by a Git merge conflict inside a lockfile -> STOP and delegate to `git-guardrails / parallel-dev-orchestrator` (`../../references/orchestration-routing.md`).
- **IF** tempted to pass `--legacy-peer-deps`, `--force`, `skipLibCheck` (to hide real type errors), or `@ts-ignore` / `# type: ignore` -> reject; fix the underlying type or version mismatch unless explicitly approved as a time-boxed workaround with an issue reference.
- **IF** adding or replacing any package -> run slopsquatting/registry verification (`GEMINI.md` Rule 8).

## 6. Safety Constraints & Failure Handling
- **Safety Constraints:** Enforce `GEMINI.md`. Never delete `package-lock.json`/`uv.lock`/`Cargo.lock` wholesale just to "try regenerating" (silently floats transitive versions). Never lower compiler strictness to force a passing build.
- **Failure Handling:** Cap repair loops at 3 failed attempts. If conflict is unsolvable without a major breaking upgrade of a core framework, halt and escalate with the exact incompatible dependency paths and upgrade options (handoff to `migration-and-deprecation`).

## 7. Validation & Completion Criteria
- **Validation Criteria:** Frozen/locked install succeeds; clean build + typecheck + test suite exit `0`; lockfile diff audited for zero surprise downgrades or untrusted packages.
- **Completion Criteria:** Build and dependency graph resolve deterministically with zero unsafe bypass flags.

## 8. Reporting Format
Markdown report with **Conflict / Error Derivation Chain**, **Manifest & Lockfile Diff Summary**, and **Clean-Room Rebuild Output**. Emit the JSON envelope from `../../references/structured-output-schemas.md` only for orchestrated multi-wave handoffs.

## 9. Related Skills & Non-Use Conditions
- **Related Skills:** Composes with `debug`, `dependency-audit-and-updates`, and `migration-and-deprecation`.
- **Do NOT Use When:** Resolving Git merge conflicts (`git-guardrails / parallel-dev-orchestrator`) or debugging runtime business-logic bugs (`debug`).
