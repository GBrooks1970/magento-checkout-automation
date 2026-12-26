---
version: 1
created: 2026-12-23T10:50Z
updated: 2026-12-26T15:30Z
project: magento-checkout-automation
type: implementation-plan
item: MAG-MAINT-09
status: implemented
approved: 2026-12-23
approved-by: Gary Brooks
merge-authority: owner
delivered: 2026-12-26
language: en-GB
---

# Implementation plan: MAG-MAINT-09 - XPS-01 Tranche 3 remediation, toolchain alignment, fail-closed gates and oracle hardening (v1)

Read the [Development Workflow](../../README.md#development-workflow),
[canonical backlog](../backlog.md), [architecture guide](../architecture.md),
[QA strategy](../qa-strategy.md), [dependency audit policy](../dependency-audit-policy.md),
[plan index](_index.md), and the merged
[Antigravity Gemini 4 v1 code review](../../.review/CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T1447Z/00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T1447Z.md).
This child implementation plan operates under the owner-approved portfolio umbrella
plan `XPS-01 v1` (approved 2026-12-14 by Gary Brooks; Decisions D1, D2, D4 and D6 apply)
and scopes one consolidated Tranche 3 maintenance pull request against `main` at
`17eca7cf152254457f16e96f4d2a009cbc3aaa60` (`17eca7c`).

## Goal, scope, exclusions and acceptance criteria

**Goal.** Remediate all verified actionable findings (Risks 1 to 9) from the merged
`Antigravity_Gemini_4_v1` code review, resolve all five unauthorised maintenance
candidates in `docs/backlog.md` v19 (`MAG-MAINT-03`, `MAG-MAINT-04`, `MAG-MAINT-06`,
`MAG-MAINT-07` and `MAG-MAINT-08`), clear the newly disclosed moderate `semver`
advisory chain (`11` entries under `GHSA-rfgr-cjwv-66j6`) via coordinated Serenity/JS,
Playwright and Cucumber 13 alignment (`XPS-01` Decision D4), establish the
portfolio-standard weekly scheduled dependency-audit workflow (`XPS-01` Decision D6)
with Node 24 native SHA-pinned GitHub Actions, harden CI/Compose/oracle gates with
mandatory failing negative controls, and reconcile all drifted repository documentation
against the canonical backlog.

### In scope

  - **Workstream A (Theme 1 & Theme 5, `XPS-01` D4 & D6 - Toolchain alignment, `semver` audit repair, Node LTS pin, SHA-pinned Actions and weekly audit):**
    - Upgrade the coherent test stack per Decision `M-1(a)`: all eight `@serenity-js/*` packages (`3.43.2 -> 3.50.0`), `playwright` and `@playwright/test` (`1.60.0 -> 1.66.1`), `@cucumber/cucumber` (`12.9.0 -> 13.3.0`), and `@types/node` (`^20.0.0 -> 24.19.5`), keeping `typescript` pinned on `5.9.x`.
    - Retire all three legacy `package.json` `overrides` (`axios: "1.21.0"`, `brace-expansion: "5.0.12"` and cross-major `"@cucumber/cucumber@12.9.0": { "glob": "14.0.9" }`) and replace them with one parent-scoped patch override `"@cucumber/cucumber@13.3.0": { "semver": "7.8.6" }` (clearing all `11` moderate `GHSA-rfgr-cjwv-66j6` entries to `0` prod / `0` total vulnerabilities) with a documented removal trigger in `docs/dependency-audit-policy.md`.
    - Pin the CI Node runtime explicitly via `.nvmrc` (`24`, per Decision `M-2(a)`), align `engines.node` to `"^22.22.2 || ^24.15.0 || >=26"`, and point `actions/setup-node` at `node-version-file: '.nvmrc'`.
    - Add `.github/workflows/dependency-audit.yml` (`XPS-01` D6: Mondays 06:00 UTC schedule, `workflow_dispatch`, path-filtered `pull_request`, read-only permissions, `concurrency`, `timeout-minutes: 10`, SHA-pinned Node 24 Actions, JSON evidence capture and 7-day artefact upload).
    - Refresh all GitHub Actions across `.github/workflows/ci.yml` and `.github/workflows/bake.yml` to verified 40-character SHA-pinned Node 24 native releases (`actions/checkout@v7.0.1`, `actions/setup-node@v7.2.0`, `actions/upload-pages-artifact@v5.0.1`, `actions/deploy-pages@v5.0.1`, `docker/login-action@v4.8.0`), add `persist-credentials: false` on read-only checkouts, remove the obsolete `FORCE_JAVASCRIPT_ACTIONS_TO_NODE24` workaround, and add `timeout-minutes: 5` to `deploy-pages`.
    - Digest-pin the four sidecar images and two base images in `docker-compose.yml`, `Dockerfile.store-app` and `Dockerfile.store-db` per Decision `M-4(a)`.
  - **Workstream B (Theme 2 & P-15 candidates `MAG-MAINT-03`, `06`, `07`, `08`; Review Risks 1 & 7 - Fail-closed verdict scripts, CI parity and local report hygiene):**
    - Add `config/expected-counts.json` as the single source of truth for scenario and Serenity document counts (`defaultScenarios: 12`, `smokeScenarios: 7`, `serenityReportDocuments: 10`).
    - Implement `scripts/verify-dry-runs.mjs` (`MAG-MAINT-03`, `npm run verify:dry-runs`) asserting exact discovered counts (`12` default, `7` smoke) with `SERENITY_ARCHIVE=off`, preserving the single stdout formatter rule in `cucumber.js`.
    - Implement `scripts/clean-reports.mjs` (`npm run clean:reports`, wired into `pretest` and `pretest:smoke`) and support `SERENITY_ARCHIVE=off` in `src/serenity.config.ts` so local `npm run verify` dry-runs never pollute `docs/reports/` (Risk 7) while `docs/reports/.gitkeep` is preserved.
    - Refactor `scripts/audit-ci.mjs` (`MAG-MAINT-06`, Decision `M-3(a)`) to export pure testable evaluation/retry functions, fail closed (exit `1`) after 3 inconclusive retries on unusable `npm audit --json` output, reject missing/malformed `metadata.vulnerabilities`, and add unit tests in `test/unit/audit-ci.test.ts`.
    - Extract inline bash CI guards (`MAG-MAINT-07`, `MAG-MAINT-08`, Risk 1) into dependency-free, unit-tested Node scripts: `scripts/check-ghcr-images.mjs` (exact 2 `ghcr.io/` refs, strict `@sha256:[a-f0-9]{64}` pin validation, manifest inspect), `scripts/check-serenity-reports.mjs` (non-missing dir, exact `10` non-empty valid JSON documents from `config/expected-counts.json`), and `scripts/check-compose-loopback.mjs` (verifies every published port across all Compose services carries `host_ip: 127.0.0.1`).
    - Upgrade `.github/workflows/ci.yml`: run full `npm run verify` (`tsc --noEmit`, `test:unit`, `audit:ci`, `verify:dry-runs`) in the fast `audit` job; call the extracted verdict scripts in `preflight` and `test`; gate `deploy-pages` safely on `github-pages` artefact presence (avoiding matrix job output overwrite races when exploratory Firefox/WebKit legs finish after Chromium).
  - **Workstream C (Theme 3 & `MAG-MAINT-04`; Review Risks 2, 3, 4, 8 & 9 - API validation, Screenplay boundaries, cart sync, stronger UI oracles and lifecycle safety):**
    - Normalise `BASE_URL` trailing slashes once via `normaliseBaseUrl()` in `src/serenity.config.ts`.
    - Add `AbortSignal.timeout` and hand-written runtime response guards (`src/api/magento-response-guards.ts`, zero new dependencies, unit-tested in `test/unit/magento-api-guards.test.ts`) to `src/api/MagentoApiClient.ts` for admin token, product search and masked guest-cart ID responses (`MAG-MAINT-04`).
    - Encapsulate guest-cart seeding in `src/tasks/SeedGuestCart.ts` so `src/step-definitions/background.steps.ts` stays thin Screenplay glue narrated in Serenity reports, and verify `{ ok: true }` in `src/tasks/AdoptSeededCart.ts` via `src/interactions/VerifyCartSeedAdoption.ts` before navigating to `BASE_URL` (Risk 4).
    - Fix `src/tasks/UpdateCartQuantity.ts` pre-reload stale-DOM race via a dedicated `src/interactions/SubmitCartQuantityUpdate.ts` waiting for the `/checkout/cart/updatePost` POST response, reload settle and updated quantity value (Risk 2).
    - Move `WaitForCartPostHandler` into `src/interactions/WaitForCartPostHandler.ts` (typed callback instead of string `waitForFunction`) and decouple `src/tasks/RemoveFromCart.ts` from `CartPage.emptyCartMessage` by waiting for `CartPage.deleteButtonFor(productName)` to be `not(isPresent())` (leaving empty-cart verification in `Then my cart should be empty`).
    - Guard `src/interactions/StabiliseCheckoutRoute.ts` against firing a redundant back-to-back reload immediately after route recovery unless `#customer-email` fails to bootstrap, while keeping `[MAG-15 ... recovery]` telemetry explicit and Chromium strictly non-recovering.
    - Strengthen UI assertion oracles (Risk 3): boundary-safe currency-agnostic money matcher (`src/config/money-match.ts`) replacing bare `includes(expectedSubtotal)`; numeric `/^\d+$/` text assertion on `CheckoutPage.orderNumber`; checkout route (`/checkout`) plus non-empty order-summary total verification on post-decline cart-intact assertion; and settled `#shipping` active-step verification alongside `checkoutLoader` + `not(isVisible())` on `I should not be able to advance to payment`.
    - Harden `src/hooks/browser.hooks.ts` (Risk 8): wrap `context.tracing.stop()` in `try/finally` so `context.close()` always executes; authenticate via `MagentoApi.authenticate()` before launching Playwright in `BeforeAll`; fix contradictory context comments; emit clear stderr diagnostics on unrecognised non-empty `SCREENSHOTS` or `TRACE` values.
    - Apply Screenplay and TypeScript hygiene (Risk 9): move `NoteCachedCartCounter` into `src/interactions/` and `ensureCartCount` into `src/tasks/VerifyCartQuantity.ts`; add `escapeCssAttr()` (`src/config/css-escape.ts`) in `src/interactions/CartPage.ts`; remove unused `isPresent` import in `src/step-definitions/checkout.steps.ts`; enable `noUnusedLocals` and `noUnusedParameters` in `tsconfig.json`; refresh stale inline comments in `AddToCart.ts`, `PlaceTheOrder.ts`, `RemoveFromCart.ts` and `declinepayment-method.js`.
  - **Workstream D (Theme 4 & `XPS-01` Section D - Documentation and canonical backlog reconciliation):**
    - Reconcile `README.md`, `docs/qa-strategy.md`, `docs/screenplay-guide.md`, `docs/architecture.md`, `docs/docker-magento-setup.md`, `docs/dependency-audit-policy.md`, `docs/planning/README.md`, `docs/planning/proposals/README.md`, `src/README.md`, `CHANGELOG.md` and `docs/backlog.md` (v19 -> v20) so zero contradictions remain against `docs/backlog.md` and live code.

### Out of scope / exclusions

  - **Exploratory WebKit and Firefox promotion posture (Item #15 preserved verbatim):** Both Firefox and WebKit remain `continue-on-error: ${{ matrix.browser != 'chromium' }}` on `main`, `schedule` and `workflow_dispatch`. Neither engine is promoted to a required PR gate without three consecutive eligible `main`/schedule runs passing 12/12 with zero `[MAG-15 ... recovery]` messages. No dedicated WebKit-only engineering rewrite is promised beyond the general `RemoveFromCart` and `StabiliseCheckoutRoute` fixes.
  - **TypeScript 6/7 major upgrade:** `typescript` stays on `5.9.x` (clean under `ts-node/register` and CommonJS; major migration is out of scope).
  - **Adding new Gherkin scenarios or re-baking GHCR Magento store images:** The exact `12` default / `7` smoke / `10` Serenity JSON contract is preserved. Do not run `bake.yml` or replace the `:2.4.8-b24@sha256:` GHCR pins in `docker-compose.ci.yml`; the comment correction in `declinepayment-method.js` takes effect naturally on the next future bake.
  - **Local Docker Compose execution while Docker Desktop is stopped:** Local verification covers all Docker-free static, unit, audit, dry-run and negative-control checks; live Dockerised Magento 2.4.8 E2E (required Chromium on PR CI, plus exploratory Firefox/WebKit and GitHub Pages verification on `main` after owner merge) runs in hosted GitHub Actions CI.
  - **Autonomous merging and cross-repository edits inside this PR:** Owner (`Gary Brooks`) retains sole merge authority on every PR. Root portfolio updates (paired handover `v27`, `portfolio-prompts/registry.yml`, `XPS-01` Outcome) follow in separate support-repository PRs only after owner merge and exact-main verification.

### Acceptance criteria

  - `npm ci` succeeds cleanly on Node 24 with `npm ls --all` exiting `0` and zero peer-dependency mismatches across `@serenity-js/*@3.50.0`, `playwright@1.66.1` and `@cucumber/cucumber@13.3.0`.
  - `npm audit --package-lock-only --omit=dev` exits `0` (`0` vulnerabilities); `npm audit --package-lock-only` exits `0` (`0` vulnerabilities across all severities under `M-1(a)`); `npm run audit:ci` exits `0`.
  - `npm run verify` exits `0` (`tsc --noEmit` with `noUnusedLocals`/`noUnusedParameters`, all `node:test` units including every mandatory negative control, `audit:ci`, and counted dry-runs asserting `12` default and `7` smoke scenarios with zero files added to `docs/reports/`).
  - Every mandatory failing negative control listed in the Verification section fails as required before the fix or on bad inputs and passes after the fix.
  - Hosted PR CI runs green across both `.github/workflows/ci.yml` (`preflight`, `audit` running `npm run verify`, `compute-browsers`, required `test (chromium)` passing `12/12` scenarios with `10` verified Serenity JSON documents and HTML report render) and `.github/workflows/dependency-audit.yml` (PR path trigger), with zero Node 20 Action deprecation warnings.
  - After explicit owner merge, exact-head `main` `e2e` run passes `preflight`, `audit`, required Chromium `12/12`, `deploy-pages` (live GitHub Pages verified HTTP `200` with `12` passing scenarios), with exploratory Firefox and WebKit results recorded accurately under Item #15.
  - Zero live contradictions remain between `docs/backlog.md` v20 and all ten companion documentation files.

## Evidence gathered before planning

All evidence below was gathered strictly read-only on `2026-12-23` against
`magento-checkout-automation` `main` at `17eca7cf152254457f16e96f4d2a009cbc3aaa60`
(`17eca7c`), Windows host, Node `v24.18.0`, npm `11.16.0`, Docker Desktop stopped
(zero Docker commands run, zero files modified before creating this planning proposal).

| Check / source | Live observed evidence on `main@17eca7c` (`2026-12-23`) | Consequence for `MAG-MAINT-09` |
|---|---|---|
| Git state & GitHub PRs | `main...origin/main` at `17eca7c`, clean working tree (`dirty=0`), `0` open PRs (`gh pr list --state open` empty). Latest handover is `v26` (`2026-12-23T08:17Z`). | Clean base for a single topic branch; zero open PR conflicts to coordinate. |
| Recent GitHub Actions `e2e` runs | Scheduled `main` run `50816307582` (`2026-12-21`) passed all 7 jobs (`preflight`, `audit`, `compute-browsers`, `chromium`, `firefox`, `webkit`, `deploy-pages`). Prior scheduled run `49425983238` (`2026-12-15`) passed `chromium` and `firefox` while exploratory `webkit` failed. Every job emitted Node.js 20 Action deprecation warnings for `actions/checkout@v4.4.0`, `actions/setup-node@v4.4.0`, `actions/upload-pages-artifact@v3.0.1` and `actions/deploy-pages@v4.0.5`. | Refreshing all workflow actions to verified Node 24 native SHAs eliminates all deprecation annotations while keeping `continue-on-error` exploratory WebKit posture intact. |
| Local `npx tsc --noEmit` & `npm run test:unit` | `tsc --noEmit` exited `0`; `npm run test:unit` exited `0` (`20/20` passed across `11` suites in `1,260.68 ms`). | Clean baseline for adding unit and negative-control test suites without extra test-runner dependencies. |
| Live `npm audit --package-lock-only --omit=dev` | Exit `0`: `found 0 vulnerabilities` (repository declares `devDependencies` only). | Weekly audit workflow enforces zero-tolerance on `--omit=dev`. |
| Live `npm audit --package-lock-only` & `npm run audit:ci` | Full audit exited **`1`** with **`11` moderate severity vulnerabilities** (`0` critical, `0` high, `0` low); `npm run audit:ci` exited `0` printing `audit:ci OK - 0 high/critical (moderate 11, low 0).`. Root cause: newly disclosed `semver` ReDoS in range parsing (`GHSA-rfgr-cjwv-66j6`, CWE-400/CWE-770, CVSS 6.2, range `>=7.0.0 <7.8.6`, fixed in `7.8.6`), hitting locked `node_modules/semver@7.7.4` (under `@cucumber/cucumber@12.9.0`) and `node_modules/@serenity-js/core/node_modules/semver@7.8.0` (cascading to all 8 `@serenity-js/*@3.43.2` packages and `@cucumber/pretty-formatter`). | Audit drifted from `0` findings on `2026-12-13` to `11` moderate entries on `2026-12-23`. Proves the immediate need for `XPS-01` D6 weekly audit and `M-1` remediation. |
| Live `npm view` & `npm outdated` compatibility check | 13 direct devDependencies behind latest behind 3 `overrides` (`axios: 1.21.0`, `brace-expansion: 5.0.12`, `@cucumber/cucumber@12.9.0 -> glob: 14.0.9`). Upstream compatible alignment verified: `@serenity-js/*@3.50.0` (`engines.node: "^22.22.2 \|\| ^24.15.0 \|\| ^26.0.0"`, `@serenity-js/core@3.50.0` depends on `semver@7.8.6`, `@serenity-js/rest` and `serenity-bdd@3.50.0` depend on `axios@1.22.0`, `@serenity-js/cucumber@3.50.0` peer range includes `^13.0.0`, `@serenity-js/playwright@3.50.0` peer requires `playwright-core ~1.66.1`), `playwright@1.66.1`, `@types/node@24.19.5`, and `@cucumber/cucumber@13.3.0` (`engines.node: "22 \|\| 24 \|\| >=26"`, removes `glob` and `minimatch` completely, exact-pins `semver@7.8.5`). | Coordinated alignment (`M-1(a)`) retires all 3 legacy overrides and clears `10` of `11` `semver` entries natively; one scoped patch override `"@cucumber/cucumber@13.3.0": { "semver": "7.8.6" }` restores `0` total vulnerabilities cleanly. |
| Verified Node 24 Action SHAs (`gh api`, `2026-12-23`) | `actions/checkout@v7.0.1` -> `3d3c42e5aac5ba805825da76410c181273ba90b1`; `actions/setup-node@v7.2.0` -> `8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce`; `actions/upload-artifact@v7.0.2` -> `cf430e030ddbb5b0abf93d22962f4752f3646cd9`; `actions/upload-pages-artifact@v5.0.1` -> `184611a949513b20f61dfa428290541c8711cfdf`; `actions/deploy-pages@v5.0.1` -> `368f82528645a54fb793d4d04e342629a3f51346`; `docker/login-action@v4.8.0` -> `8aa5831fb8d48d8f76594c7ddde61ae58019f550`. | Immutable 40-char pins ready for `ci.yml`, `bake.yml` and `dependency-audit.yml` matching sibling Tranche 1 and Tranche 2 repositories. |
| Local `docs/reports/` inspection | `1,712` files accumulated on disk (matching Review Risk 7: dry-runs write JSON into `./docs/reports` and neither `verify` nor `test` cleans prior artefacts). | Confirms need for `SERENITY_ARCHIVE=off` during dry-runs and `scripts/clean-reports.mjs` as `pretest`/`pretest:smoke`. |
| Code review & backlog cross-check | `docs/backlog.md` v19 has 5 unauthorised candidates (`MAG-MAINT-07` MEDIUM; `MAG-MAINT-03`, `04`, `06`, `08` LOW). Direct source inspection confirmed all 9 review Risks (`ci.yml:108-158,193-214,433-512`, `audit-ci.mjs:48-88`, `MagentoApiClient.ts:47,82-169`, `UpdateCartQuantity.ts:13-19`, `RemoveFromCart.ts:8-31`, `StabiliseCheckoutRoute.ts:32-51`, `AdoptSeededCart.ts:17-23`, `background.steps.ts:30-38`, `cart.steps.ts:30-75`, `checkout.steps.ts:3,64-78,107-115`, `validation.steps.ts:21-37`, `browser.hooks.ts:57,73-97,197-205`, `CartPage.ts:32-45`) and all 10 drifted docs. | Every workstream item is empirically grounded on `main@17eca7c` with exact line numbers and zero unverified claims. |

## Proposed design, alternatives, trade-offs and risks

### Detailed workstream design

  - **Workstream A - Toolchain alignment, Node 24 LTS pin and weekly audit (`Theme 1`, `Theme 5`, `XPS-01` D4 & D6):**
    - Under `M-1(a)`, update `package.json` direct `devDependencies` to exact aligned pins: `@cucumber/cucumber: "13.3.0"`, all eight `@serenity-js/*` packages (`assertions`, `console-reporter`, `core`, `cucumber`, `playwright`, `rest`, `serenity-bdd`, `web`) to `"3.50.0"`, `playwright` and `@playwright/test` to `"1.66.1"`, and `@types/node` to `"24.19.5"`. Retain `typescript: "^5.3.0"` (locked `5.9.3`) and `ts-node: "^10.9.0"`.
    - Delete the three legacy `overrides` (`axios`, `brace-expansion`, `"@cucumber/cucumber@12.9.0": { "glob": "14.0.9" }`) and set `"overrides": { "@cucumber/cucumber@13.3.0": { "semver": "7.8.6" } }`. Document the exact removal trigger in `docs/dependency-audit-policy.md`: remove this single patch override once an upstream `@cucumber/cucumber` release declares `semver >= 7.8.6`.
    - Commit `.nvmrc` (`24`), update `engines.node` to `"^22.22.2 || ^24.15.0 || >=26"` (matching `@serenity-js/core@3.50.0` and `@cucumber/cucumber@13.3.0` while accepting this workstation's Node `24.18.0`), and update `actions/setup-node` in `ci.yml` and `dependency-audit.yml` to `node-version-file: '.nvmrc'`. Keep `test` job on `runs-on: ubuntu-24.04` (updated comment: deterministic LTS runner rather than Playwright 1.60 workaround).
    - Author `.github/workflows/dependency-audit.yml` (`XPS-01` D6): `schedule` (`cron: '0 6 * * 1'`), `workflow_dispatch`, and path-filtered `pull_request`; `permissions: { contents: read }`; `concurrency: { group: dependency-audit-${{ github.ref }}, cancel-in-progress: false }`; `timeout-minutes: 10`; SHA-pinned `actions/checkout@v7.0.1` (`persist-credentials: false`), `actions/setup-node@v7.2.0` (`node-version-file: '.nvmrc'`, `cache: npm`), `npm ci`, capture `audit-evidence/npm-audit-prod.json` and `audit-evidence/npm-audit-full.json` via `--package-lock-only --json`, fail on `npm audit --package-lock-only --omit=dev`, run `npm run audit:ci`, write a Markdown vulnerability breakdown to `$GITHUB_STEP_SUMMARY`, and upload `audit-evidence/` with `actions/upload-artifact@v7.0.2` (`if: always()`, `if-no-files-found: error`, `retention-days: 7`).
    - Under `M-4(a)`, resolve and append immutable `@sha256:<digest>` multi-arch manifest digests for `markoshust/magento-nginx:1.28-0`, `markoshust/magento-php:8.4-fpm-2`, `mariadb:11.4`, `valkey/valkey:8.1-alpine`, `markoshust/magento-opensearch:3-0` and `markoshust/magento-rabbitmq:4.2-0` across `docker-compose.yml`, `Dockerfile.store-app` and `Dockerfile.store-db`, keeping `:2.4.8-b24@sha256:` pins in `docker-compose.ci.yml` untouched.
  - **Workstream B - Fail-closed verdict scripts, CI parity and report hygiene (`MAG-MAINT-03`, `06`, `07`, `08`; Risks 1 & 7):**
    - Add `config/expected-counts.json` (`{ "defaultScenarios": 12, "smokeScenarios": 7, "serenityReportDocuments": 10 }`) consumed by both `scripts/verify-dry-runs.mjs` and `scripts/check-serenity-reports.mjs`.
    - `scripts/verify-dry-runs.mjs` (`MAG-MAINT-03`): runs `cucumber-js --profile <profile> --dry-run --format summary` for `default` and `smoke` with `SERENITY_ARCHIVE=off` (passing `--format summary` on CLI only for dry-run counting without touching `cucumber.js`), rejects non-zero exits, undefined/ambiguous steps, missing summary lines, or count mismatches against `config/expected-counts.json`. Exports `parseDryRunScenarioCount(output)` and `assertDryRunCount(profile, output, expected)` for unit testing.
    - `src/serenity.config.ts` & `scripts/clean-reports.mjs` (Risk 7): skip registering `ArtifactArchiver` when `process.env.SERENITY_ARCHIVE === 'off'`; `clean-reports.mjs` deletes `docs/reports/*.json`, `docs/reports/*.png`, `docs/reports/traces/` and `docs/reports/videos/` while strictly preserving `docs/reports/.gitkeep`, wired as `pretest`, `pretest:smoke` and `clean:reports`.
    - `scripts/audit-ci.mjs` (`MAG-MAINT-06`, Decision `M-3`): export `evaluateAuditOutput(stdout, stderr)` and `runAuditGate(options)` with injectable runner/sleep; require valid JSON containing numeric `metadata.vulnerabilities` counts; fail exit `1` on `critical + high > 0`; under `M-3(a)`, exit `1` (`audit:ci FAIL - inconclusive after retries`) when retries exhaust without a valid report (or under `M-3(b)`, emit `audit:ci WARN` and exit `0`).
    - `scripts/check-ghcr-images.mjs` (`MAG-MAINT-07`): export `validateGhcrImageRefs(imageLines)` requiring exact count `2` of `ghcr.io/` images and strict digest format `/^ghcr\.io\/[^@\s]+@sha256:[a-f0-9]{64}$/`; CLI runs `docker compose -f docker-compose.yml -f docker-compose.ci.yml config --images` and checks `docker manifest inspect` for both refs, writing `available=true|false` to `$GITHUB_OUTPUT`.
    - `scripts/check-serenity-reports.mjs` (`MAG-MAINT-07`): export `verifySerenityReportDir(dir, expectedCount)` failing closed on missing directory, `0` files, empty/non-JSON/empty-object files, or count does not equal `expectedCount` (`10`).
    - `scripts/check-compose-loopback.mjs` (`MAG-MAINT-08` + Risk 1): export `verifyLoopbackOnlyPorts(composeConfigYaml)` parsing every service's `ports:` entries in rendered `docker compose config` output, requiring at least one published port and failing closed if any published port on any service lacks `host_ip: 127.0.0.1` (closing the second-exposed-port bypass on `db`, `redis`, `opensearch` or `rabbitmq`).
    - `.github/workflows/ci.yml` `audit` and `deploy-pages` hardening (Risk 1):
      - Replace `test:unit` + `audit:ci` in `audit` job with `npm run verify` (running `tsc --noEmit`, `test:unit`, `audit:ci` and `verify:dry-runs`), restoring parity with `docs/qa-strategy.md`.
      - Avoid naive matrix job output races for `deploy-pages` (where a later-finishing exploratory `firefox` or `webkit` leg overwrites a matrix job output set only by `chromium`): keep the `test` job name unchanged, add read-only `actions: read` alongside `pages: write` / `id-token: write` on `deploy-pages`, and run a pre-deploy step checking `repos/${{ github.repository }}/actions/runs/${{ github.run_id }}/artifacts` for `name == 'github-pages'`; execute `actions/deploy-pages` only when `steps.artifact.outputs.present == 'true'`, cleanly skipping deployment if `serenity-guard` blocked artefact upload while preserving publish-on-failure when Chromium produces all `10` Serenity JSON files.
  - **Workstream C - API validation, Screenplay boundaries, synchronisation, UI oracles and lifecycle hygiene (`MAG-MAINT-04`; Risks 2, 3, 4, 8 & 9):**
    - `src/config/base-url.ts` + `src/serenity.config.ts`: export pure `normaliseBaseUrl(raw)` stripping trailing slashes so `BASE_URL=http://localhost:8080/` never yields `//rest/V1`.
    - `src/api/magento-response-guards.ts` + `src/api/MagentoApiClient.ts` (`MAG-MAINT-04`, Risk 4): add hand-written type guards `parseAdminToken`, `parseProductSearchResult` and `parseGuestCartId` throwing explicit errors naming the endpoint and observed payload shape; pass `signal: AbortSignal.timeout(timeoutMs)` (default `15_000` ms) to every `fetch()` call; support optional `fetchImpl` injection for deterministic unit tests; align `verifyProductIsAvailable` URL construction with `CallAnApi.at(BASE_URL)`.
    - `src/tasks/SeedGuestCart.ts` + `src/interactions/VerifyCartSeedAdoption.ts` + `src/tasks/AdoptSeededCart.ts` + `src/step-definitions/background.steps.ts` (Risk 4): move the three cart-seeding API calls out of `background.steps.ts` into `SeedGuestCart.with(productName, quantity)` (a Serenity Task narrating API setup in living documentation), and verify the `/cartseed/cart/adopt` response parses to `{ ok: true }` (failing fast with HTTP/body diagnostics on disabled flag `404` or `400`) before returning to `BASE_URL`.
    - `src/interactions/SubmitCartQuantityUpdate.ts` + `src/tasks/UpdateCartQuantity.ts` (Risk 2): coordinate clicking `CartPage.updateCartButton` with awaiting the `/checkout/cart/updatePost` POST response + `domcontentloaded` load state, then verify `CartPage.subtotal` visibility and `Value.of(CartPage.quantityInputFor(productName))` equals `String(to)` so pre-reload DOM cannot satisfy the wait prematurely.
    - `src/interactions/WaitForCartPostHandler.ts` + `src/tasks/RemoveFromCart.ts` + `src/step-definitions/cart.steps.ts` (Risk 2 & Risk 9): move `WaitForCartPostHandler` into `src/interactions/` using a typed `waitForFunction` callback; wait for `CartPage.deleteButtonFor(productName)` to be `not(isPresent())` inside `RemoveFromCart.product(productName)` (decoupling single-item empty-cart assumption); wait for `CartPage.emptyCartMessage` visibility inside `Then('my cart should be empty')`; move `NoteCachedCartCounter` into `src/interactions/NoteCachedCartCounter.ts` and `ensureCartCount` into `src/tasks/VerifyCartQuantity.ts`.
    - `src/interactions/StabiliseCheckoutRoute.ts` (Risk 2): after a route-recovery `page.goto(CheckoutPage.url())`, check whether `CheckoutPage.emailInput` becomes present/visible within a bounded probe before triggering the second `needsBootstrapReload` navigation, eliminating unconditional double reloads while preserving `[MAG-15 ... recovery]` stderr telemetry and Chromium strictness. Verify `ProvideShippingDetails.valid()` vs `SelectShippingMethod.flatRate()` shipping-step interaction carefully against live Magento 2.4.8 on PR CI (keeping `withEmail()` and `incomplete()` form submission intact).
    - UI assertion oracle hardening (Risk 3):
      - `src/config/money-match.ts`: pure `exactMoneyPattern(expectedAmount)` (`/(?:^|[^\d.])<escaped>(?=$|[^\d])/`) used with `matches(...)` in `cart.steps.ts` and `checkout.steps.ts`, rejecting substring false positives (`"$145.00"`, `"$45.009"`).
      - `src/step-definitions/checkout.steps.ts`: assert `Text.of(CheckoutPage.orderNumber)` matches `/^\d+$/` alongside `isVisible()`; assert post-decline cart-intact checks `Page.current().url().pathname` includes `/checkout`, `CheckoutPage.paymentSection` `isVisible()`, `CheckoutPage.orderSummaryBlock` `isVisible()`, and `Text.of(CheckoutPage.orderSummaryBlock)` contains a formatted non-empty total (`/\d+\.\d{2}/`); delete unused `isPresent` import.
      - `src/step-definitions/validation.steps.ts`: after waiting for `CheckoutPage.checkoutLoader` to clear, assert `CheckoutPage.paymentSection` is `not(isVisible())`, `Page.current().url().pathname` includes `/checkout`, and the shipping step container (`CheckoutPage.emailInput` / shipping step) remains present and active (proving the actor remained on shipping rather than passing on an unsubmitted frame 0, while respecting the live Magento 2.4.8 observation that empty address inputs do not set `aria-invalid`).
    - `src/hooks/browser.hooks.ts`, `src/config/screenshots.ts`, `src/config/css-escape.ts`, `src/interactions/CartPage.ts`, `tsconfig.json` (Risks 8 & 9): wrap `context.tracing.stop()` in `try/finally` closing `context` (extracted helper unit-tested); run `await MagentoApi.authenticate()` before `resolveBrowserType().launch(...)` in `BeforeAll`; fix contradictory comment at lines 73-74; warn to stderr on unrecognised non-empty `SCREENSHOTS` or `TRACE` env values (preserving existing fallback unit test contract while surfacing typos); escape product names in `CartPage.ts` via `escapeCssAttr()`; enable `noUnusedLocals: true` and `noUnusedParameters: true` in `tsconfig.json`; refresh stale inline comments in `AddToCart.ts`, `PlaceTheOrder.ts`, `RemoveFromCart.ts` and `declinepayment-method.js`.
  - **Workstream D - Documentation and canonical backlog reconciliation (`Theme 4`, Section D, Risk 6):**
    - Update `README.md`, `docs/qa-strategy.md`, `docs/screenplay-guide.md`, `docs/architecture.md`, `docs/docker-magento-setup.md`, `docs/dependency-audit-policy.md`, `docs/planning/README.md`, `docs/planning/proposals/README.md`, `src/README.md`, `CHANGELOG.md` and `docs/backlog.md` (v20), keeping `docs/backlog.md` as the single authoritative candidate/status ledger rather than duplicating counts across guides.

### Alternatives considered

  - **Option 1 (Recommended): One consolidated Tranche 3 PR (`MAG-MAINT-09`) with six isolated, reviewable commits (approval -> dependencies -> verdict guards -> runtime/oracle fixes -> workflows/docs -> evidence).**
    - *Pros:* Follows `XPS-01` Decision D1, avoids repeated full Magento Docker CI cycles (~15-20 min per PR), reconciles all five `docs/backlog.md` v19 candidates and all nine review Risks together, and allows independent commit-level rollback of dependencies without losing security or oracle repairs.
    - *Cons:* Broad surface across `package.json`, `scripts/`, `src/`, `.github/workflows/` and `docs/` (mitigated by strict per-commit boundaries and full hosted Chromium E2E verification before merge).
  - **Option 2: Split into two PRs (PR 1: dependencies + CI + P-15 guards; PR 2: Screenplay/oracle fixes + docs).**
    - *Pros:* Smaller per-PR diff.
    - *Cons:* Doubles owner review/merge overhead, duplicates `docs/backlog.md` and `README.md` churn, and splits tightly coupled `verify` / `ci.yml` / `docs/qa-strategy.md` updates across two rounds.
  - **Option 3: Keep toolchain frozen (`3.43.2` / `1.60.0` / `12.9.0`) and add a fourth override for `semver@7.8.6` (Option `M-1(b)`).**
    - *Pros:* Avoids upgrading Serenity/JS, Playwright and Cucumber now.
    - *Cons:* Accumulates four npm `overrides` (including the cross-major Cucumber `glob` 14 override), leaves Playwright `1.60.0` behind `1.66.1`, and defers `XPS-01` Decision D4 (`@cucumber/cucumber` 12 -> 13).

### Key risks and mitigations

  - **Risk 1 - `@cucumber/cucumber@13.3.0` + `@serenity-js/*@3.50.0` + `playwright@1.66.1` runtime compatibility with Magento 2.4.8:** Moving Cucumber 12 -> 13 and Serenity 3.43 -> 3.50 is a coordinated upgrade across the runner and reporter. *Mitigation:* Isolate all dependency/lockfile changes in Commit 2; verify `npm ci`, `npm ls --all`, `ts-node/register`, single stdout formatter (`@serenity-js/cucumber`), counted dry-runs (`12`/`7`), and full hosted PR CI Chromium E2E (`12/12` scenarios, `10` populated Serenity JSON documents, HTML render) before merge. Fallback to `M-1(b)` only if an unresolvable Serenity/Cucumber regression is proven and approved via a linked plan revision.
  - **Risk 2 - Local Docker Desktop is stopped during implementation:** Live cart/checkout wait changes (`UpdateCartQuantity`, `RemoveFromCart`, `AdoptSeededCart`, `validation.steps.ts`, `checkout.steps.ts`) cannot be executed against local Docker while Docker Desktop is stopped. *Mitigation:* Prove all pure logic, API guards, matchers and negative controls locally via `node:test`, then require full hosted PR CI (`e2e` against real pre-baked Magento 2.4.8 containers) to pass `12/12` Chromium scenarios with `10` Serenity JSON reports before requesting owner merge.
  - **Risk 3 - Matrix output race in `deploy-pages`:** Reading a matrix job output in `deploy-pages` can be clobbered when exploratory Firefox/WebKit legs finish after Chromium. *Mitigation:* Check actual `github-pages` artefact presence via the GitHub Actions run artifacts API inside `deploy-pages` (`permissions: { actions: read, pages: write, id-token: write }`) instead of relying on matrix job outputs.
  - **Risk 4 - Sidecar container digest resolution without a local Docker daemon (`M-4(a)`):** Resolving multi-arch manifest list digests must match Docker's `linux/amd64` runner resolution. *Mitigation:* Resolve top-level OCI/Docker manifest-list digests from Docker Hub registry API (supporting multi-arch Linux amd64/arm64) and verify pull + startup cleanly in hosted PR CI (`ubuntu-24.04`).

## Steps (Ordered scoped commits)

All steps execute only after explicit owner approval of `MAG-MAINT-09 v1` (including choices `M-1` through `M-5`).

1. **Commit 1 - Approval record first (mandatory gate):** Create branch `maint/mag-maint-09-xps-01-tranche-3` from clean `main@17eca7c`. Record the owner's verbatim decision, UTC date, identity, version, scope and `M-1..M-5` selections in `docs/implementation-plans/2026-12-23_mag-maint-09-xps-01-tranche-3-remediation.md` (`status: approved`, `approved: "<UTC date>"`, `approved-by: Gary Brooks`), update `docs/implementation-plans/_index.md`, and commit ONLY these two planning files before any dependency, code or workflow edit.
2. **Commit 2 - Isolated dependency & lockfile alignment (`Workstream A`):** Update `package.json`, `.nvmrc`, `package-lock.json` (regenerated cleanly on Node 24) and the pin/override sections of `docs/dependency-audit-policy.md` per approved `M-1` and `M-2`. Verify `npm ci`, `npm ls --all`, `npm audit --package-lock-only --omit=dev`, `npm audit --package-lock-only`, `npx tsc --noEmit`, `npm run test:unit`, and both Cucumber dry-runs immediately.
3. **Commit 3 - Fail-closed verdict scripts, count source & report hygiene (`Workstream B`):** Create `config/expected-counts.json`, `scripts/verify-dry-runs.mjs`, `scripts/clean-reports.mjs`, `scripts/check-ghcr-images.mjs`, `scripts/check-serenity-reports.mjs`, `scripts/check-compose-loopback.mjs`; update `scripts/audit-ci.mjs` (`M-3`), `src/serenity.config.ts` (`SERENITY_ARCHIVE=off` + `normaliseBaseUrl`), `src/config/base-url.ts` and `package.json` scripts; add `test/unit/audit-ci.test.ts`, `test/unit/verdict-scripts.test.ts` and `test/unit/report-hygiene.test.ts` registered in `test/unit/_all.ts`.
4. **Commit 4 - API guards, Screenplay boundaries, synchronisation, UI oracles & lifecycle hygiene (`Workstream C`):** Create `src/api/magento-response-guards.ts`, `src/config/money-match.ts`, `src/config/css-escape.ts`, `src/interactions/WaitForCartPostHandler.ts`, `src/interactions/SubmitCartQuantityUpdate.ts`, `src/interactions/VerifyCartSeedAdoption.ts`, `src/interactions/NoteCachedCartCounter.ts`, `src/tasks/SeedGuestCart.ts`, `src/tasks/VerifyCartQuantity.ts` and `src/hooks/trace-finalise.ts`; update `src/api/MagentoApiClient.ts`, `src/tasks/UpdateCartQuantity.ts`, `src/tasks/RemoveFromCart.ts`, `src/tasks/AdoptSeededCart.ts`, `src/interactions/StabiliseCheckoutRoute.ts`, `src/interactions/CartPage.ts`, `src/hooks/browser.hooks.ts`, `src/config/screenshots.ts`, `src/step-definitions/{background,cart,checkout,validation}.steps.ts`, `tsconfig.json`, and stale comments (`AddToCart.ts`, `PlaceTheOrder.ts`, `RemoveFromCart.ts`, `declinepayment-method.js`); add unit tests in `test/unit/magento-api-guards.test.ts`, `test/unit/money-match.test.ts`, `test/unit/css-escape.test.ts` and `test/unit/trace-finalise.test.ts`.
5. **Commit 5 - CI workflows, sidecar digests & documentation reconciliation (`Workstreams A, B & D`):** Create `.github/workflows/dependency-audit.yml` (`XPS-01` D6); update `.github/workflows/ci.yml` (`audit` -> `npm run verify`, extracted guard scripts, `.nvmrc`, Node 24 SHA-pinned Actions, `deploy-pages` artefact-presence guard and timeout); refresh `.github/workflows/bake.yml` SHA-pinned Actions; apply sidecar/base digests in `docker-compose.yml` and `Dockerfile.store-*` (per `M-4(a)`); add `test/unit/workflow-contract.test.ts`; reconcile `README.md`, `docs/qa-strategy.md`, `docs/screenplay-guide.md`, `docs/architecture.md`, `docs/docker-magento-setup.md`, `docs/dependency-audit-policy.md`, `docs/planning/README.md`, `docs/planning/proposals/README.md`, `src/README.md`, `CHANGELOG.md` and `docs/backlog.md` (v20).
6. **Commit 6 - Verification evidence, implementation log & PR publication:** Run the full local verification suite plus every mandatory failing negative control; clean local stale `docs/reports/` via `npm run clean:reports`; author immutable `docs/implementation-logs/<date>_mag-maint-09-xps-01-tranche-3.md` and `docs/walkthroughs/<date>_mag-maint-09-xps-01-tranche-3.md`; push branch and open one unmerged PR; verify hosted PR CI (`e2e` and `dependency-audit`) green; STOP for explicit owner merge authority.
7. **Post-merge closure (only after explicit owner merge):** Verify exact-head `main` `e2e` run (audit, required Chromium `12/12`, exploratory Firefox/WebKit telemetry recorded accurately, `deploy-pages` and live GitHub Pages HTTP `200`), mark `MAG-MAINT-09` `implemented` with PR/SHA evidence in a docs-only closure update if required, and coordinate paired portfolio handover `v27` + `portfolio-prompts/registry.yml` sync in separate support-repository PRs.

## Verification (including mandatory failing negative controls)

### Positive verification checks

  - **Clean install & lockfile integrity:** `npm ci && npm ls --all` exits `0` with zero peer-dependency errors and verified `semver@7.8.6` resolution (`npm explain semver`).
  - **Dependency security audit:** `npm audit --package-lock-only --omit=dev` exits `0` (`0` vulnerabilities); `npm audit --package-lock-only` exits `0` (`0` vulnerabilities under `M-1(a)`); `npm run audit:ci` exits `0`.
  - **Full local static & unit gate:** `npm run verify` exits `0` (`npx tsc --noEmit` clean with `noUnusedLocals`/`noUnusedParameters`, all `node:test` suites passing with `0` failures and `0` skips, `npm run audit:ci` clean, `npm run verify:dry-runs` confirming exact `12` default and `7` smoke scenarios with `0` files added to `docs/reports/`).
  - **Hosted PR CI (`e2e` and `dependency-audit`):**
    - `dependency-audit`: passes on PR path trigger, `0` prod / `0` high findings, uploads `audit-evidence/` artefact.
    - `e2e`: `preflight` (validates exact `2` digest-pinned GHCR refs + all-port loopback binding), `audit` (runs full `npm run verify`), `test (chromium)` (pulls pinned images, starts Magento 2.4.8 stack, warms up, passes `12/12` scenarios with zero flakes, passes `scripts/check-serenity-reports.mjs` with `10` non-empty valid JSON documents, renders HTML via `npm run test:report`, uploads Pages artefact, tears down cleanly), zero Node 20 Action deprecation annotations.
  - **Post-merge exact-main & live Pages check (after owner merge):** exact-head `main` `e2e` passes `audit`, required Chromium `12/12`, `deploy-pages` (live `https://gbrooks1970.github.io/magento-checkout-automation/` returns HTTP `200` showing `12` passing scenarios across all four features), and records exploratory Firefox and WebKit results honestly under Item #15.

### Mandatory failing negative controls

Every hardened gate, parser and fix MUST be proven with an automated negative control that fails deterministically:

| Target (`item` / `Risk`) | Mandatory failing negative control | Required failing behaviour |
|---|---|---|
| `scripts/verify-dry-runs.mjs` (`MAG-MAINT-03`) | Pass a fixture output with `11 scenarios` (expected `12`), `6 scenarios` (expected `7`), undefined step output, or missing scenario summary line. | Exits non-zero / throws naming the profile, expected count and observed count. |
| `scripts/audit-ci.mjs` (`MAG-MAINT-06`) | Feed (1) `""` empty stdout, (2) `"<html>502 Bad Gateway</html>"` non-JSON, (3) `"{}"` missing `metadata.vulnerabilities`, and (4) valid JSON with `high: 1`. | High advisory always exits `1`; empty/malformed/missing-counts after retries exit `1` under `M-3(a)` (or print `audit:ci WARN` and exit `0` under `M-3(b)`). |
| `scripts/check-ghcr-images.mjs` (`MAG-MAINT-07`) | Feed (1) `1` GHCR image, (2) `3` GHCR images, (3) `2` GHCR images where one uses a bare tag without `@sha256:<64-hex>`, and (4) a truncated 32-hex digest. | Every case fails (throws / exits `1`) with an explicit error message. |
| `scripts/check-serenity-reports.mjs` (`MAG-MAINT-07`) | Feed (1) non-existent directory, (2) empty directory (`0` files), (3) `10` files where one is `0`-byte or invalid JSON / `{}`, and (4) `9` valid JSON files. | Every case fails (throws / exits `1`) naming the exact defect. |
| `scripts/check-compose-loopback.mjs` (`MAG-MAINT-08`, Risk 1) | Feed rendered Compose YAML where (1) `app` port `8080` omits `host_ip`, (2) `app` binds `127.0.0.1` while `db` exposes `3306` without `host_ip: 127.0.0.1`, and (3) zero published ports exist. | Every case fails (throws / exits `1`), closing the second-exposed-port bypass. |
| `src/api/magento-response-guards.ts` & `MagentoApiClient` (`MAG-MAINT-04`, Risk 4) | Feed `null`, `123`, `""`, `{ items: "wrong" }`, `{ total_count: 1, items: [{}] }` to each of the 3 response guards; inject a hanging `fetchImpl` exceeding timeout. | Every malformed body throws naming the endpoint and received shape; hanging fetch aborts with timeout error. |
| `src/interactions/VerifyCartSeedAdoption.ts` (Risk 4) | Feed HTTP `404` HTML page or `{"ok":false,"error":"No active quote"}` payload to the adopt-response validator. | Throws immediately with clear fixture-error diagnostic. |
| `src/config/money-match.ts` & `css-escape.ts` & order-number oracle (Risk 3, Risk 9) | Match `"$145.00"` and `"$45.009"` against `exactMoneyPattern("45.00")`; match `""` and `"Pending"` against `/^\d+$/`; pass `15" Bag` to `escapeCssAttr`. | Substring false positives and empty/non-numeric order IDs fail the matcher; quote is escaped cleanly (`15\" Bag`). |
| `SERENITY_ARCHIVE=off` & `scripts/clean-reports.mjs` (Risk 7) | Snapshot `docs/reports/` file count before and after `npm run verify:dry-runs`; run `clean-reports.mjs` on a temp dir with `.json`, `.png`, `traces/`, `videos/` and `.gitkeep`. | Dry-run adds `0` files to `docs/reports/`; cleaner removes all artefacts while preserving `.gitkeep`. |
| `src/hooks/trace-finalise.ts` (Risk 8) | Inject a stub Playwright `context` whose `tracing.stop()` rejects with an error. | `context.close()` is still invoked inside `finally` (zero context leak). |
| `test/unit/workflow-contract.test.ts` (Risk 1, Theme 5) | Pass a workflow fixture with an unpinned `actions/checkout@v7` tag or an `audit` job missing `npm run verify`. | Workflow contract validator fails deterministically. |

## Delivery and rollback

### Delivery

  - **Repository:** `GBrooks1970/magento-checkout-automation` only (no cross-repo commits inside this PR).
  - **Branch and PR:** Single topic branch `maint/mag-maint-09-xps-01-tranche-3` targeting `main`, opened as one unmerged pull request after all local checks and negative controls pass.
  - **Merge authority:** **Gary Brooks** retains sole merge authority after inspecting green PR CI evidence across both `e2e` and `dependency-audit`.
  - **Cross-repository follow-up (separate PRs after owner merge and exact-main verification):** Update paired handover `v27` in `test-automation-portfolio/session-notes/`, refresh `portfolio-prompts/registry.yml`, and append delivery status to `XPS-01` Outcome.

### Rollback

  - **Before merge:** Withdraw or revise the unmerged PR branch with zero impact on `main`.
  - **After merge:** Revert cleanly via a reviewed revert PR (`git revert -m 1 <merge-sha>`).
  - **Isolated dependency rollback:** Because Commit 2 isolates `package.json`, `package-lock.json` and `.nvmrc` from verdict scripts (Commit 3), Screenplay/oracle fixes (Commit 4) and workflows/docs (Commit 5), a toolchain regression can be reverted independently without losing fail-closed gates, API guards or documentation fixes.
  - **Recovery verification:** Re-run `npm ci`, `npm run verify`, and hosted PR/main `e2e` checks on any revert PR; if rolling back Commit 2 restores `GHSA-rfgr-cjwv-66j6`, record the 11 moderate entries explicitly in `docs/dependency-audit-policy.md`.

## Decisions put to the owner

Central decisions requiring explicit owner selection before implementation starts (Option `(a)` is recommended for every decision):

  - **`M-1` - Toolchain alignment and `semver` (`GHSA-rfgr-cjwv-66j6`, `11` moderate entries) remediation (`XPS-01` D4):**
    - `(a)` **(Recommended)** Upgrade coherently to `@serenity-js/*@3.50.0`, `playwright@1.66.1`, `@playwright/test@1.66.1`, `@cucumber/cucumber@13.3.0` and `@types/node@24.19.5` (holding `typescript` on `5.9.x`), retiring all three legacy `overrides` (`axios`, `brace-expansion`, `glob`) and adding one parent-scoped patch override `"@cucumber/cucumber@13.3.0": { "semver": "7.8.6" }` with an explicit removal trigger in `docs/dependency-audit-policy.md` (`0` prod / `0` total vulnerabilities).
    - `(b)` Keep `@serenity-js/*@3.43.2`, `playwright@1.60.0` and `@cucumber/cucumber@12.9.0` frozen and add a fourth override (`"semver": "7.8.6"`) to clear `GHSA-rfgr-cjwv-66j6`.
    - `(c)` Leave the `11` moderate `semver` entries unpatched under `--audit-level=high` and record them in `docs/dependency-audit-policy.md`.
  - **`M-2` - Explicit Node LTS runtime pin (Review Risk 5):**
    - `(a)` **(Recommended)** Commit `.nvmrc` set to `24` (Node 24 LTS), point `actions/setup-node` in `ci.yml` and `dependency-audit.yml` at `node-version-file: '.nvmrc'`, and under `M-1(a)` align `engines.node` to `"^22.22.2 || ^24.15.0 || >=26"` (matching `@serenity-js/*@3.50.0` and `@cucumber/cucumber@13.3.0`, accepting local Node `24.18.0`, and stopping silent CI drift to Node 26).
    - `(b)` Pin `.nvmrc` to `22` (Node 22 LTS) and `@types/node` to `22.20.8`.
    - `(c)` Keep floating `node-version-file: 'package.json'` with `engines.node: ">=20"`.
  - **`M-3` - Audit gate behaviour on unusable `npm audit --json` output after retries (`MAG-MAINT-06`):**
    - `(a)` **(Recommended)** Switch `scripts/audit-ci.mjs` to **fail closed (exit `1`)** after 3 inconclusive retries so an unreachable advisory database or corrupted output never turns the security gate silently green (a transient outage is cleared by re-running the job), updating `docs/dependency-audit-policy.md` and adding unit tests.
    - `(b)` Retain the documented SEC-01 fail-open exit `0` + `audit:ci WARN` after 3 retries, re-affirming the policy exception in `docs/dependency-audit-policy.md` and testing both the warning and exit `0`.
  - **`M-4` - Digest-pinning the four Compose sidecars and two Dockerfile base images (Review Risk 5):**
    - `(a)` **(Recommended)** Append immutable `@sha256:<digest>` manifest-list pins to `app`, `phpfpm`, `db`, `redis`, `opensearch` and `rabbitmq` in `docker-compose.yml`, `Dockerfile.store-app` and `Dockerfile.store-db` (matching CODEX-09's GHCR digest standard, verified via hosted PR CI pull).
    - `(b)` Defer sidecar/base digest pinning and retain digest enforcement on the two GHCR store images in `docker-compose.ci.yml` only.
  - **`M-5` - Plan approval and CI verification boundary (`MAG-MAINT-09 v1`):**
    - `(a)` **(Recommended)** Approve `MAG-MAINT-09 v1` with `M-1(a)` to `M-4(a)`, using hosted GitHub Actions PR CI for live Dockerised Magento 2.4.8 verification while Docker Desktop is stopped locally; owner retains sole merge authority on the PR and exact-main verification.
    - `(b)` Approve with modified selections on `M-1` to `M-4`.
    - `(c)` Request a revised plan or keep `magento-checkout-automation` resting.

| Decision | Options | Recommended | Owner's answer |
|---|---|---|---|
| `M-1` - Toolchain alignment & `semver` (`GHSA-rfgr-cjwv-66j6`) | (a) Serenity `3.50.0` + Playwright `1.66.1` + Cucumber `13.3.0` + `@types/node@24.19.5` + single scoped `semver@7.8.6` override; (b) Freeze `3.43.2`/`1.60.0`/`12.9.0` + 4th `semver@7.8.6` override; (c) Record 11 moderate entries unpatched | **(a)** | `M-1(a)` (Gary Brooks, 2026-12-23) |
| `M-2` - Explicit Node LTS pin | (a) `.nvmrc` = `24` + `engines.node: "^22.22.2 \|\| ^24.15.0 \|\| >=26"`; (b) `.nvmrc` = `22` + `@types/node@22.20.8`; (c) Keep floating `>=20` | **(a)** | `M-2(a)` (Gary Brooks, 2026-12-23) |
| `M-3` - `audit-ci.mjs` unusable report after retries (`MAG-MAINT-06`) | (a) Fail closed (exit `1`) after 3 retries; (b) Keep documented fail-open exit `0` + warning | **(a)** | `M-3(a)` (Gary Brooks, 2026-12-23) |
| `M-4` - Sidecar & base container digest pins | (a) Digest-pin all 6 base/sidecar refs in `docker-compose.yml` and `Dockerfile.store-*`; (b) Keep GHCR-only digest pins | **(a)** | `M-4(a)` (Gary Brooks, 2026-12-23) |
| `M-5` - Approval of `MAG-MAINT-09 v1` | (a) Approve `MAG-MAINT-09 v1` with `M-1(a)`..`M-4(a)` (hosted CI Docker proof, owner merge authority); (b) Approve with custom selections; (c) Revise or defer | **(a)** | `M-5(a)` (Gary Brooks, 2026-12-23) |

## Owner authorisation

> On 2026-12-23 the project owner (Gary Brooks) approved `MAG-MAINT-09 v1` in full,
> selecting `M-1(a)`, `M-2(a)`, `M-3(a)`, `M-4(a)` and `M-5(a)`.

  - Scope: `MAG-MAINT-09 v1` consolidated Tranche 3 remediation on branch
    `maint/mag-maint-09-xps-01-tranche-3-remediation` targeting `main@17eca7c`.
  - Verification boundary: all Docker-free checks and mandatory failing negative controls
    run locally; live Dockerised Magento 2.4.8 E2E runs in hosted GitHub Actions PR CI.
  - Control: Gary Brooks retains sole merge authority on the resulting pull request and
    any follow-up closure or cross-repository updates; pause for a revised plan if the
    design changes materially.

## Outcome

Implemented, merged on owner authority in [PR 80](https://github.com/GBrooks1970/magento-checkout-automation/pull/80) at `main@2ae5644` (`2026-12-26`), and verified green on exact-head `main` (`e2e` run [`51967316180`](https://github.com/GBrooks1970/magento-checkout-automation/actions/runs/51967316180) PASS including Dockerised Magento 2.4.8 Chromium E2E `12/12` and `deploy-pages`; live Serenity Reports HTTP `200`, `74,820` B at <https://gbrooks1970.github.io/magento-checkout-automation/>). All five maintenance candidates (`MAG-MAINT-03`, `04`, `06`, `07`, `08`) are closed (`0` open items, `0/0` audit); exploratory Firefox/WebKit posture under Item #15 preserved.
