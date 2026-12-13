# Migration Plans

[<- Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T1447Z.md) | [Next: Metrics Annex ->](ANNEX/METRICS.md)

**Reviewer:** AI assistant (Antigravity Gemini 4)
**Date:** 2026-12-13T14:47Z
**Reviewed Commit:** `main` @ `fa88bb1`

---

## 1. Single Source of Truth for Features and Verification Counts

The repository already holds a single canonical Gherkin store in `features/` (no duplicate feature copies), so consolidation here focuses on unifying scenario/document count expectations, dry-run verification, and documentation references:

- **Establish one manifest of expected counts:** Create a small, versioned config module (e.g. `src/config/expected-counts.ts` or JSON config) declaring the canonical `default` scenario count (`12`), `smoke` scenario count (`7`), and aggregated Serenity JSON document count (`10`, explaining the 3-row Scenario Outline aggregation).
- **Replace unchecked dry-runs in `npm run verify` (`MAG-MAINT-03`):** Introduce `scripts/verify-dry-runs.mjs` (Node built-ins only) to execute both `default` and `smoke` profiles with `--dry-run`, parse discovered counts, fail non-zero on any mismatch, and preserve the sole-stdout-formatter rule in [cucumber.js](cucumber.js).
- **Prevent dry-run pollution of `docs/reports/` (Risk 7):** Pass an explicit flag/env var (e.g. `SERENITY_ARCHIVE=off`) during dry-runs so `src/serenity.config.ts` omits `ArtifactArchiver`, and wire a `scripts/clean-reports.mjs` pre-step for local `npm test` and `npm run test:smoke` while preserving `docs/reports/.gitkeep`.
- **Consume the same expected Serenity JSON count in CI (`MAG-MAINT-07`):** Extract the inline `serenity-guard` step in [.github/workflows/ci.yml](.github/workflows/ci.yml) into `scripts/check-serenity-reports.mjs` reading the single count source, replacing the hardcoded `SERENITY_EXPECTED_SCENARIOS: 10` duplication.
- **Prove failure modes with negative-control unit tests:** Add `node:test` suites in `test/unit/` feeding wrong scenario counts, missing directories, empty JSON files, and short JSON counts to `verify-dry-runs.mjs` and `check-serenity-reports.mjs`, confirming exit `1` on each.
- **Eliminate duplicate status prose in secondary docs (Risk 6):** Update [README.md](README.md), [docs/qa-strategy.md](docs/qa-strategy.md), [docs/screenplay-guide.md](docs/screenplay-guide.md), and [docs/architecture.md](docs/architecture.md) to link directly to [docs/backlog.md](docs/backlog.md) for open-candidate counts and run receipts rather than repeating mutable counts across five files.

---

## 2. Docker Compose for Local Development and Reproducibility

Local Docker containerisation is already operational via the pre-baked GHCR overlay (`docker-compose.yml` + `docker-compose.ci.yml`), so this plan closes the remaining reproducibility, security-pinning, and cross-browser parity gaps:

- **Digest-pin all remaining runtime and base images (Risk 5):** Append `@sha256:<digest>` pins to the four mutable sidecar images in [docker-compose.yml](docker-compose.yml) (`app`, `redis`, `opensearch`, `rabbitmq`) and the two base images in [Dockerfile.store-app](Dockerfile.store-app) and [Dockerfile.store-db](Dockerfile.store-db), matching CODEX-09's immutability standard in [docker-compose.ci.yml](docker-compose.ci.yml).
- **Enforce strict multi-port loopback validation (`MAG-MAINT-08` + Risk 1):** Extract the loopback assertion from [.github/workflows/ci.yml](.github/workflows/ci.yml) into `scripts/check-compose-loopback.mjs` that parses `docker compose config` and fails if *any* published port lacks `host_ip: 127.0.0.1` (closing the second-exposed-port bypass), backed by unit tests.
- **Document local WebKit `magento.test` bring-up parity (Risk 2):** Add a concise "Running WebKit locally" subsection to [docs/docker-magento-setup.md](docs/docker-magento-setup.md) documenting the `/etc/hosts` entry (`127.0.0.1 magento.test`), the three `bin/magento config:set` commands used by CI, and the explicit `MAGENTO_ADMIN_USERNAME`/`MAGENTO_ADMIN_PASSWORD` env vars required because `isLocalhostTarget('http://magento.test:8080')` intentionally returns `false`.
- **Verify Windows / Docker storage hygiene:** Preserve the `E:\_DockerData` awareness for local Windows hosts and retain disposable volume teardown (`down -v`) guidance; note that the six pre-baked images require ~4.2 GB on disk.
- **Keep `bake.yml` cleanly separated from routine runs:** Continue treating [.github/workflows/bake.yml](.github/workflows/bake.yml) as an infrequent manual/`bake/**` image builder (requiring Marketplace secrets only in the `bake` environment), while updating `docs/docker-magento-setup.md` and `docs/qa-strategy.md` CI recipes to show digest-pinned image references and `magento.test:8080`.

---

## 3. GitHub Actions / Workflow Hardening and Current Status

**Current status (from tracked repository records, not re-run remotely in this review):** Both workflows ([.github/workflows/ci.yml](.github/workflows/ci.yml) and [.github/workflows/bake.yml](.github/workflows/bake.yml)) are active, SHA-pinned on all nine `uses:` entries, and last verified green on `main` at `8d48e2e` (run `48335539543`: audit 0 findings, 20 units, Chromium 12/12, Firefox 12/12 exploratory, WebKit 11/12 exploratory, Pages deployed).

Hardening steps to close Risks 1, 5, and 7:

- **Bring `audit` job to full `npm run verify` parity:** Add `npx tsc --noEmit` and counted Cucumber dry-runs (`default` and `smoke`) to the fast `audit` job in [.github/workflows/ci.yml](.github/workflows/ci.yml) so TypeScript errors and broken step bindings fail every PR even if Docker preflight skips `test`.
- **Pin CI Node runtime explicitly:** Commit `.nvmrc` (e.g. `22` or `24` LTS) and switch `actions/setup-node` in `audit` and `test` from `node-version-file: 'package.json'` (which floats on `>=20`) to `node-version-file: '.nvmrc'`, aligning `@types/node` and removing silent Node-major drift.
- **Extract and unit-test preflight, audit, and report guards (`MAG-MAINT-06`, `07`, `08`):** Move the preflight GHCR digest check, loopback check, and Serenity JSON check into `scripts/`, add `node:test` negative controls for all three plus [scripts/audit-ci.mjs](scripts/audit-ci.mjs), and apply the owner's decision on `audit-ci.mjs`'s fail-open vs fail-closed outage handling.
- **Gate `deploy-pages` on Chromium's `serenity-guard` outcome:** Export a job output (`report-ready`) from the `test` job reflecting `steps.serenity-guard.outcome == 'success'` on the `chromium` leg, and require `needs.test.outputs.report-ready == 'true'` in `deploy-pages.if` so a `BeforeAll` crash never triggers a broken missing-artefact deploy.
- **Plan coordinated Actions and toolchain upgrade:** Track the quarterly refresh of SHA-pinned Actions (evaluating `actions/checkout@v5` / `actions/setup-node@v5` once Node 24 action runtimes are desired) alongside a coordinated Playwright 1.66+ / Serenity/JS 3.49+ upgrade that allows retiring the `ubuntu-24.04` runner pin and the three `package.json` `overrides`.
- **Refresh the observable MAG-15 promotion tracker:** After each eligible `main` or weekly `schedule` run, record Firefox and WebKit `MAG-15 promotion` summary verdicts in [docs/qa-strategy.md](docs/qa-strategy.md) so the tracker reflects current evidence rather than the stale `2026-08-03` snapshot.

---

[<- Previous: Architecture Assessment](06_ARCHITECTURE_ASSESSMENT.md) | [Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T1447Z.md) | [Next: Metrics Annex ->](ANNEX/METRICS.md)
