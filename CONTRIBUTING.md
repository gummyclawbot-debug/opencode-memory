# Contributing to codexfi

Thanks for wanting to help! This guide gets you from zero to a working dev environment as quickly as possible.

## Prerequisites

- [Bun](https://bun.sh) ≥ 1.1 (runtime + test runner + package manager)
- [Git](https://git-scm.com)
- A [Voyage AI](https://www.voyageai.com) API key (free tier works for dev/test)
- An extraction provider key: [Anthropic](https://console.anthropic.com), [xAI](https://console.x.ai), or [Google](https://aistudio.google.com/apikey)

## Project structure

```
codexfi/
├── plugin/          # Core plugin — extraction, storage, injection, CLI, dashboard
│   └── src/
├── testing/         # Unit + integration + e2e test suites
│   └── src/
├── benchmark/       # Accuracy benchmark (retrieval + answer evaluation)
│   └── src/
└── .github/         # CI workflows, issue/PR templates
```

Everything ships as a single npm package (`codexfi`). There is no separate backend or frontend — the dashboard is embedded in the plugin and served via `codexfi dashboard`.

## Setup

```bash
# 1. Fork and clone
git clone https://github.com/<your-user>/codexfi.git
cd codexfi

# 2. Install dependencies
cd plugin && bun install && cd ..
cd testing && bun install && cd ..

# 3. Copy env file and add your API keys
cp .env.example .env
# Edit .env with your VOYAGE_API_KEY and extraction provider key
```

## Development workflow

### Build the plugin

```bash
cd plugin
bun run build          # builds both plugin + CLI
bun run build:plugin   # plugin only
bun run build:cli      # CLI only
bun run typecheck      # TypeScript type checking (no emit)
```

### Run tests

```bash
cd testing
bun run test           # all unit + integration tests
bun run test:unit      # unit tests only
bun run test:integration  # integration tests only (needs API keys)
```

### Smoke test (end-to-end)

```bash
cd plugin
bun run smoke:e2e      # quick e2e validation
```

### Run the benchmark

```bash
cd benchmark
bun run bench
```

## Making changes

1. **Branch** from `main`: `git checkout -b feat/your-change`
2. **Code** your change in the relevant directory (`plugin/`, `testing/`, `benchmark/`)
3. **Test** — add or update tests for your changes
4. **Type-check** — run `bun run typecheck` in `plugin/`
5. **Commit** with [Conventional Commits](https://www.conventionalcommits.org/):
   - `fix:` for bug fixes
   - `feat:` for new features
   - `docs:` for documentation
   - `test:` for test changes
   - `chore:` for maintenance
6. **Push** and open a PR against `main`

## Commit conventions

This project uses [Release Please](https://github.com/googleapis/release-please) for automated releases. Your commit messages drive the changelog:

- `fix(plugin): description` → patch release
- `feat(plugin): description` → minor release
- `feat!: description` or `BREAKING CHANGE:` footer → major release

## What to work on

Check [open issues](https://github.com/prosperitypirate/codexfi/issues) for `good first issue` or `help wanted` labels. Priorities:

1. **Bug fixes** — anything tagged `bug`
2. **Tests** — improving coverage, especially for edge cases
3. **Documentation** — README, code comments, examples
4. **Features** — check with maintainers before large changes
5. **DX improvements** — better error messages, CLI UX, tooling

## Code style

- TypeScript with strict mode
- Use existing patterns — check neighboring files before introducing new conventions
- Keep imports explicit (no barrel re-exports unless one already exists)
- Prefer `const` and pure functions where practical
- Error messages should be actionable ("Expected X but got Y" not "Error")

## Questions?

Open a [Discussion](https://github.com/prosperitypirate/codexfi/discussions) for design questions or proposals. Issues are for bugs and concrete feature requests.
