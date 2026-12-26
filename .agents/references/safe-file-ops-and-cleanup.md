# Safe File Operations, Dead-Code Verification & Config Hygiene (Shared Reference)

## 1. Mandatory Pre-Destruction Reference Verification Protocol

NEVER delete, rename, move, or overwrite a file because it "looks unused." Complete ALL 6 checks first:
1. **Static Module Graph:** Run ecosystem dead-code detector (table below) from all declared entry points.
2. **Dynamic & Reflective References:** Grep for string paths, dynamic `import()`, `require()`, `getattr()`, `importlib`, DI container scans, class-name strings, and template/view lookups.
3. **Framework Conventions:** Check file-based routing (Next.js/Nuxt/SvelteKit/Rails), ORM models/migrations, Pydantic/dataclass fields, pytest fixtures, decorators, plugins, and hook registries.
4. **Build, Bundle & Packaging Configs:** Inspect `package.json` (`main`, `exports`, `bin`, `files`, `scripts`), `tsconfig.json`, `pyproject.toml`, `Dockerfile`, `Makefile`, bundler configs, and asset manifests.
5. **CI/CD & Automation Scripts:** Search `.github/workflows/`, `.gitlab-ci.yml`, `scripts/`, `infra/`, Terraform/Helm charts, and cron jobs.
6. **External & Runtime Entry Points:** Verify whether the file is a published library export, CLI binary, webhook handler, static public asset, or documentation target.

## 2. Ecosystem Dead-Code Tools & False-Positive Traps

| Ecosystem | Primary Tool(s) | Typical Command | High-Risk False-Positive Traps (Verify Manually) |
| --- | --- | --- | --- |
| **JS / TS** | `knip` (replaces archived `depcheck`/`ts-prune`) | `npx knip` (audit only; never blind `--allow-remove-files`) | Dynamic `import(var)`, framework file routes lacking plugin config, `package.json` subpaths, virtual Vite modules, CSS/asset strings |
| **Python** | `vulture` + `deptry` (optional `skylos`) | `vulture src/ --min-confidence 80` | Flask/FastAPI/Django routes, Pydantic model fields, Jinja2 globals, pytest fixtures, `getattr()` / `f_locals`, protocol methods |
| **Go** | `deadcode` + `staticcheck` (`U1000`) | `deadcode ./...` and `go mod tidy` (dry check) | Build-tag-gated files (`//go:build`), reflection, `init()` side effects, CGo/exported library symbols |
| **Rust** | `rustc` `dead_code` lint + `cargo-machete` / `cargo-udeps` | `cargo clippy --all-targets` + `cargo machete` | Feature-flagged (`#[cfg(feature = "...")]`) items, proc-macros, FFI `extern "C"` |
| **Java / C# / PHP** | IDE/Compiler analyzers (`IDE0051`/`IDE0052`), `shipmonk/dead-code-detector` (PHPStan) | Static analyzer / PHPStan pass | Spring/CDI reflection, DI container bindings, serialization DTOs, Doctrine/ORM callbacks |

## 3. Barrel File & Import Hygiene Rules (JS/TS & Modular Repos)

- Avoid folder-wide re-export barrels (`export * from './...'`) inside application source trees: they expand module graphs, degrade tree-shaking, create circular dependencies, and add substantial build/test/lint overhead (JS ecosystem benchmarks report ~15%–80% slowdowns depending on graph size).
- Keep explicit public entrypoints ONLY at true package/bounded-context boundaries (`package.json#exports` or module `api.ts`), and forbid internal files inside a module from importing via its own public barrel.

## 4. Twelve-Factor Configuration & Secrets Hygiene

- **Separate Config from Secrets:** Non-secret deploy-varying config (`PORT`, `LOG_LEVEL`, feature flags, service URLs) belongs in environment variables validated at startup with an explicit schema. Secrets (API keys, DB passwords, signing keys) belong in a secrets manager injected at runtime—never in Git, client bundles, or plaintext CI logs.
- **Maintain `.env.example` as a Contract:** List every required/optional variable with placeholder values, types/defaults, and zero real credentials; verify `.env*` local secret files are gitignored.
- **Secrets Scanning & Incident Rule:** Layer fast pre-commit/CI diff scanning (`gitleaks` or `betterleaks`) with scheduled live-verified history scanning (`trufflehog`). **If a real secret is ever found in Git history, deleting it from HEAD is insufficient—it MUST be rotated/revoked immediately**, its blast radius audited, and ownership assigned.
