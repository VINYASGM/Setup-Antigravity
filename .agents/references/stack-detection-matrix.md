# Stack Detection Matrix (Shared Reference)

Detect the repository's actual stack from filesystem artifacts before choosing commands, linters, or patterns. Never guess.

## 1. Ecosystem & Manifest Detection

| Indicator File(s) | Ecosystem | Package Manager / Resolver | Lockfile (Truth Source) | Strict / Frozen Install |
| --- | --- | --- | --- | --- |
| `package.json` + `pnpm-lock.yaml` / `pnpm-workspace.yaml` | JS / TS | `pnpm` | `pnpm-lock.yaml` | `pnpm install --frozen-lockfile` |
| `package.json` + `package-lock.json` | JS / TS | `npm` | `package-lock.json` | `npm ci` |
| `package.json` + `yarn.lock` (`.yarnrc.yml`) | JS / TS | `yarn` (Berry/Classic) | `yarn.lock` | `yarn install --immutable` (Berry) / `--frozen-lockfile` |
| `package.json` + `bun.lock` / `bun.lockb` | JS / TS | `bun` | `bun.lock` | `bun install --frozen-lockfile` |
| `pyproject.toml` + `uv.lock` | Python | `uv` | `uv.lock` | `uv sync --locked` |
| `pyproject.toml` + `poetry.lock` | Python | `poetry` | `poetry.lock` | `poetry install --no-root` (verify lock with `poetry check --lock`) |
| `requirements*.txt` / `Pipfile.lock` | Python | `pip` / `pipenv` | `requirements.lock` / `Pipfile.lock` | `pip install --require-hashes -r ...` / `pipenv sync` |
| `go.mod` + `go.sum` | Go | `go` (MVS) | `go.mod` + `go.sum` | `go mod download && go mod verify` |
| `Cargo.toml` + `Cargo.lock` | Rust | `cargo` | `Cargo.lock` | `cargo fetch --locked` |
| `pom.xml` | Java / Kotlin | Maven | `pom.xml` (pinned versions) | `mvn -B -ntp dependency:go-offline` |
| `build.gradle` / `build.gradle.kts` | Java / Kotlin | Gradle | `gradle.lockfile` (if enabled) | `./gradlew --refresh-dependencies` (or `--write-locks` audit) |
| `*.csproj` / `*.sln` / `Directory.Packages.props` | C# / .NET | `dotnet` / NuGet | `packages.lock.json` | `dotnet restore --locked-mode` |
| `Gemfile` + `Gemfile.lock` | Ruby | Bundler | `Gemfile.lock` | `bundle install --deployment` / `bundle check` |
| `composer.json` + `composer.lock` | PHP | Composer | `composer.lock` | `composer install --no-interaction` + `composer validate --strict` |

## 2. Monorepo, Build Orchestration & Infrastructure Signals

- **Monorepo Orchestrators:** `turbo.json` (Turborepo), `nx.json` (Nx), `WORKSPACE`/`MODULE.bazel` (Bazel), `pants.toml` (Pants), `rush.json` (Rush), Cargo `[workspace]`, `go.work`, `pnpm-workspace.yaml`, `uv` `[tool.uv.workspace]`.
- **CI/CD & Governance:** `.github/workflows/*.yml`, `.gitlab-ci.yml`, `Jenkinsfile`, `.circleci/`, `CODEOWNERS`, `AGENTS.md`, `CLAUDE.md`, `.cursor/rules/`, `docs/adr/`, `.editorconfig`, `.pre-commit-config.yaml`, `lefthook.yml`.
- **Data & Runtime:** `migrations/`, `alembic/`, `prisma/schema.prisma`, `drizzle.config.*`, `flyway/`, `liquibase/`, `compose.yaml`/`docker-compose.yml`, `Dockerfile`, `terraform/`, `helm/`, `k8s/`.
- **API Contracts:** `openapi.{yaml,yml,json}`, `swagger.*`, `asyncapi.*`, `*.graphql`/`schema.graphql`, `*.proto` + `buf.yaml`.

## 3. Runtime Capability Probe (Always Check Before Acting)

Probe available tools once per session and record fallbacks:
- Shell availability (`sh -c 'echo ok'`)
- Git read-only availability (`git --version`, `git rev-parse --is-inside-work-tree`)
- Language runtimes & package managers (`node -v`, `python3 --version`, `uv --version`, `go version`, `cargo --version`, `java -version`, `dotnet --version`)
- Container runtime (`docker info` / `docker compose version`) for Testcontainers / local DB parity
- Specialized scanners (`osv-scanner`, `semgrep`, `gitleaks`, `trufflehog`, `knip`, `vulture`, `squawk`, `oasdiff`, `buf`, `schemathesis`, `axe`)
