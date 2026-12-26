# Verification Commands & Architecture Fitness Matrix (Shared Reference)

Always prefer exact scripts declared in the repository (`package.json`, `Makefile`, `justfile`, `pyproject.toml`, CI workflows) over generic defaults below.

## 1. Per-Ecosystem Deterministic Verification Matrix

| Ecosystem | Build / Typecheck | Lint / Format Check | Unit / Integration Test | Architecture Boundary / Fitness Check |
| --- | --- | --- | --- | --- |
| **TypeScript / JS** | `tsc --noEmit` (or `pnpm build`) | `eslint .` / `biome check .` | `vitest run` / `jest` / `node --test` | `dependency-cruiser`, `eslint-plugin-boundaries`, `nx lint` |
| **Python** | `mypy .` / `pyright` | `ruff check . && ruff format --check .` | `pytest -q` | `lint-imports` (`import-linter`), `pytestarch` |
| **Go** | `go build ./... && go vet ./...` | `golangci-lint run` / `staticcheck ./...` | `go test -race ./...` | `go-arch-lint`, `internal/` package boundary tests |
| **Rust** | `cargo check --all-targets --locked` | `cargo clippy --all-targets -- -D warnings && cargo fmt --check` | `cargo test --locked` | Workspace crate boundaries + `cargo deny check` |
| **Java / Kotlin** | `mvn -B test-compile` / `./gradlew compileJava` | Checkstyle / SpotBugs / ktlint / detekt | `mvn -B test` / `./gradlew test` | `ArchUnit` (`@ArchTest`, `FreezingArchRule` for legacy) |
| **C# / .NET** | `dotnet build --no-restore -warnaserror` | `dotnet format --verify-no-changes` | `dotnet test --no-build` | `ArchUnitNET` / `NetArchTest` |
| **Ruby** | `srb tc` / `steep check` (if typed) | `rubocop` | `bundle exec rspec` / `rails test` | `bundle exec packwerk check` |
| **PHP** | `vendor/bin/phpstan analyse` / `psalm` | `phpcs` / `pint --test` | `vendor/bin/phpunit` / `pest` | `deptrac analyse` |

## 2. API, Schema, and Documentation Verification

- **OpenAPI breaking-change check:** `oasdiff breaking <base-spec> <head-spec> --fail-on ERR` and `oasdiff validate <spec>`
- **Protobuf / gRPC breaking check:** `buf lint && buf breaking --against <base>`
- **GraphQL breaking check:** `graphql-inspector diff <old-schema> <new-schema>`
- **PostgreSQL migration lint:** `squawk <migration.sql>` (or Rails `strong_migrations`)
- **Markdown / Links / Mermaid:** `markdownlint-cli2`, `lychee` / relative-link script, `mmdc` parse validation, and executing documented shell/quickstart snippets in an isolated env.

## 3. Complexity & Clone Measurement

- **Cognitive Complexity (target <=15 per function for new/changed code):** SonarQube/SonarLint, `eslint-plugin-sonarjs` (`sonarjs/cognitive-complexity`), Go `gocognit -over 15 .`, Python `flake8-cognitive-complexity` / `complexipy`, Rust `clippy::cognitive_complexity`.
- **Cyclomatic Complexity (test-path planning, typical band <=10–15):** `lizard`, Python `radon cc`, Go `gocyclo`, ESLint `complexity`.
- **Clone Detection (Types 1–2 automated; Types 3–4 manual review):** `jscpd`, PMD CPD.

## 4. Verification Evidence Standard

Every verification check reported to the user must record:
1. Exact command executed (including working directory and key flags)
2. Exit code (`0` pass, non-zero fail)
3. Concise quantitative summary (tests passed/failed/skipped, warnings/errors count)
4. Scope note (full suite vs. targeted subset; explicitly mark unexecuted layers `UNVERIFIED`).
