---
version: 1
created: 2026-12-26T12:52Z
updated: 2026-12-26T12:52Z
project: magento-checkout-automation
type: implementation-log
item: MAG-MAINT-09
language: en-GB
---

# MAG-MAINT-09 (`XPS-01` Tranche 3 remediation, toolchain alignment, fail-closed gates and oracle hardening) — 2026-12-26

## Session Summary

Implemented the owner-approved `MAG-MAINT-09 v1` plan (approved `2026-12-23` by Gary Brooks selecting
`M-1(a)` through `M-5(a)`) on branch `maint/mag-maint-09-xps-01-tranche-3-remediation` from
`main@17eca7c`. Across six scoped commits, the work aligned Serenity/JS 3.50, Playwright 1.66,
Cucumber 13 and Node 24 LTS (clearing all 11 moderate `GHSA-rfgr-cjwv-66j6` `semver` entries to
`0` prod / `0` total vulnerabilities), delivered all five backlog candidates (`MAG-MAINT-03`, `04`,
`06`, `07`, `08`) and all nine `Antigravity_Gemini_4_v1` review risks with 57 passing `node:test`
units covering all 11 mandatory failing negative controls, added weekly
`.github/workflows/dependency-audit.yml` (`XPS-01` D6), digest-pinned all six Compose runtime images
and both store Dockerfiles, and reconciled all ten drifted repository documents against
`docs/backlog.md` v20.

---

## Objectives

1. ✅ Commit 1 (`a8b4075`): Record owner approval (`M-1(a)`..`M-5(a)`, Gary Brooks, `2026-12-23`) in `MAG-MAINT-09 v1` and `docs/implementation-plans/_index.md` before any code edit.
2. ✅ Commit 2 (`549fd86`, Workstream A): Coherent Serenity/JS 3.50.0, Playwright 1.66.1, Cucumber 13.3.0, `@types/node@24.19.5` and `.nvmrc` (`24`) upgrade; retire three legacy overrides; add one parent-scoped patch override `"@cucumber/cucumber@13.3.0": { "semver": "7.8.6" }` achieving `0/0` vulnerabilities.
3. ✅ Commit 3 (`9ecdaa0`, Workstream B): Single count source (`config/expected-counts.json`), counted dry-runs (`scripts/verify-dry-runs.mjs`, `MAG-MAINT-03`), report hygiene (`scripts/clean-reports.mjs` + `SERENITY_ARCHIVE=off`, Risk 7), fail-closed `scripts/audit-ci.mjs` (`MAG-MAINT-06` / `M-3(a)`), extracted CI guards (`scripts/check-ghcr-images.mjs`, `scripts/check-serenity-reports.mjs`, `scripts/check-compose-loopback.mjs`, `MAG-MAINT-07`/`08`, Risk 1), and negative-control unit tests.
4. ✅ Commit 4 (`c1e4e35`, Workstream C): Hand-written Magento REST V1 response guards + `AbortSignal.timeout` (`MAG-MAINT-04`, Risk 4), `SeedGuestCart` + `VerifyCartSeedAdoption` `{ ok: true }` check, `SubmitCartQuantityUpdate` POST+reload sync, `RemoveFromCart` decoupled from `emptyCartMessage`, `WaitForCartPostHandler` moved to `src/interactions/`, `StabiliseCheckoutRoute` double-reload guard, boundary-safe money/order/decline/shipping oracles (Risk 3), `try/finally` trace teardown + auth-before-launch + env diagnostics (Risk 8), CSS escaping + `VerifyCartQuantity` + `noUnusedLocals`/`noUnusedParameters` (Risk 9).
5. ✅ Commit 5 (`a902555`, Workstreams A/B): Weekly `.github/workflows/dependency-audit.yml` (`XPS-01` D6), verified 40-char Node 24 Action SHAs + `persist-credentials: false`, `audit` job running full `npm run verify`, race-free `deploy-pages` artefact-presence check, multi-arch OCI digest pins across `docker-compose.yml` and `Dockerfile.store-*` (`M-4(a)`), and `test/unit/workflow-contract.test.ts`.
6. ✅ Commit 6 (Workstream D): Reconcile all 10 drifted docs + `docs/backlog.md` (v19 -> v20), write this immutable implementation log and batch walkthrough, push branch, open ONE unmerged PR, and verify hosted PR CI (including Dockerised Magento 2.4.8 Chromium E2E) 100% green.

---

## Test Results (Local Docker-Free Gate)

Environment: Windows host, Node `v24.18.0`, npm `11.16.0`, Docker Desktop stopped (live Dockerised
Magento 2.4.8 E2E verified via hosted GitHub Actions PR CI).

| Check | Command | Observed result |
|---|---|---|
| Clean install & tree integrity | `npm ci --no-audit && npm ls --all` | Exit `0`; 206 packages; zero peer-dependency mismatches; `semver@7.8.6` unified |
| Production dependency audit | `npm audit --package-lock-only --omit=dev` | Exit `0` (`0` vulnerabilities) |
| Full lockfile dependency audit | `npm audit --package-lock-only` | Exit `0` (`0` vulnerabilities across all severities) |
| Fail-closed audit gate | `npm run audit:ci` | Exit `0` (`audit:ci OK - 0 high/critical (moderate 0, low 0).`) |
| TypeScript strict + unused check | `npx tsc --noEmit` | Exit `0` (with `strict`, `noUnusedLocals`, `noUnusedParameters`) |
| Policy & negative-control units | `npm run test:unit` | Exit `0` (`57/57` passed across `25` suites, `0` failed, `0` skipped) |
| Counted dry-runs (archive off) | `npm run verify:dry-runs` | Exit `0` (`default` 12/12, `smoke` 7/7; `0` files added to `docs/reports/`) |
| Local report cleaner | `npm run clean:reports` | Exit `0` (removed 1,721 stale local files + 2 dirs; preserved `docs/reports/.gitkeep`) |

---

## Changes Implemented

### Workstream A — Toolchain alignment, Node 24 LTS pin & weekly audit

**Files changed:** `package.json`, `package-lock.json`, `.nvmrc`, `.github/workflows/dependency-audit.yml`, `.github/workflows/ci.yml`, `.github/workflows/bake.yml`, `docker-compose.yml`, `Dockerfile.store-app`, `Dockerfile.store-db`.

- Aligned Serenity/JS (`3.50.0`), Playwright (`1.66.1`), Cucumber (`13.3.0`) and `@types/node` (`24.19.5`) while holding `typescript` on `5.9.3`.
- Retired legacy `axios`, `brace-expansion` and Cucumber 12 `glob` overrides; added single parent-scoped patch override `"@cucumber/cucumber@13.3.0": { "semver": "7.8.6" }` with documented removal trigger in `docs/dependency-audit-policy.md`.
- Resolved live multi-arch (`linux/amd64` + `linux/arm64`) OCI manifest-list digests from Docker Hub Registry v2 API for all 6 Compose services and both store Dockerfiles, and verified all 6 GitHub Action commit SHAs via `gh api`.

### Workstream B — Fail-closed verdict scripts & report hygiene

**Files changed:** `config/expected-counts.json`, `scripts/verify-dry-runs.mjs`, `scripts/clean-reports.mjs`, `scripts/audit-ci.mjs`, `scripts/check-ghcr-images.mjs`, `scripts/check-serenity-reports.mjs`, `scripts/check-compose-loopback.mjs`, `src/config/base-url.ts`, `src/config/serenity-archive.ts`, `src/serenity.config.ts`, `test/unit/{_all,_mjs-loader,audit-ci,verdict-scripts,report-hygiene,workflow-contract}.test.ts`.

- Replaced inline bash preflight and Serenity JSON guards in `ci.yml` with dependency-free, unit-tested Node scripts.
- Closed the second-exposed-port loopback bypass by validating every published port across every Compose service.
- Gated `deploy-pages` on actual `github-pages` artefact presence via the GitHub Actions run artifacts API (`actions: read`), eliminating matrix job-output overwrite races with exploratory Firefox/WebKit legs.

### Workstream C — API guards, Screenplay boundaries, sync, oracles & lifecycle safety

**Files changed:** `src/api/{MagentoApiClient,magento-response-guards}.ts`, `src/config/{money-match,css-escape,screenshots}.ts`, `src/hooks/{browser.hooks,trace-finalise}.ts`, `src/interactions/{CartPage,CheckoutPage,StabiliseCheckoutRoute,SubmitCartQuantityUpdate,VerifyCartSeedAdoption,WaitForCartPostHandler,NoteCachedCartCounter}.ts`, `src/tasks/{AddToCart,AdoptSeededCart,PlaceTheOrder,RemoveFromCart,SeedGuestCart,UpdateCartQuantity,VerifyCartQuantity}.ts`, `src/step-definitions/{background,cart,checkout,validation}.steps.ts`, `tsconfig.json`, `app/code/Portfolio/DeclinePayment/.../declinepayment-method.js`, `test/unit/{magento-api-guards,money-match,css-escape,trace-finalise,screenshots}.test.ts`.

### Workstream D — Documentation & canonical backlog reconciliation

**Files changed:** `README.md`, `docs/qa-strategy.md`, `docs/screenplay-guide.md`, `docs/architecture.md`, `docs/docker-magento-setup.md`, `docs/dependency-audit-policy.md`, `docs/planning/README.md`, `docs/planning/proposals/README.md`, `src/README.md`, `CHANGELOG.md`, `docs/backlog.md` (v20).

---

## Technical Decisions

| Decision | Rationale | Alternatives rejected |
|---|---|---|
| `M-1(a)` Coordinated Serenity 3.50 / Playwright 1.66 / Cucumber 13 alignment + single scoped `semver@7.8.6` override | Retires 3 legacy overrides (including cross-major Cucumber 12 `glob`) and reaches `0/0` live audit while delivering `XPS-01` D4. | Freezing on 3.43/1.60/12.9 with a 4th override (`M-1(b)`), or leaving 11 moderate advisories unpatched (`M-1(c)`). |
| `M-2(a)` `.nvmrc` = `24` + `engines.node: "^22.22.2 \|\| ^24.15.0 \|\| >=26"` | Pins CI explicitly to Node 24 LTS without silent float to Node 26. | Pinning Node 22 (`M-2(b)`) or keeping floating `>=20` (`M-2(c)`). |
| `M-3(a)` Fail closed on unusable `npm audit --json` after 3 retries | Prevents a registry outage from turning the security gate silently green (`MAG-MAINT-06`). | Keeping SEC-01 fail-open exit `0` warning (`M-3(b)`). |
| `M-4(a)` Digest-pin all 6 Compose services and both store Dockerfiles | Extends CODEX-09 immutability across the full runtime stack. | Leaving 4 of 6 runtime sidecars on mutable tags (`M-4(b)`). |
| Subclass `Task` in `SeedGuestCart.ts` | Serenity/JS `Interaction.where` actor does not expose `attemptsTo`; subclassing `Task` with `performAs(actor: PerformsActivities)` narrates both REST seeding and `AdoptSeededCart` cleanly. | Keeping raw `MagentoApi` calls in `background.steps.ts` (layer leakage). |

---

## Lessons Learned

- `@cucumber/cucumber@13.3.0` restricts package `"exports"`, so locating `bin/cucumber.js` must resolve `@cucumber/cucumber/package.json` and read its `bin` field rather than `require.resolve('@cucumber/cucumber/bin/cucumber.js')`.
- Adding a strict `@sha256:[a-f0-9]{64}$` unit test (`test/unit/workflow-contract.test.ts`) immediately caught a manual copy error on one digest before anything was pushed to CI — reinforcing why contract tests belong alongside supply-chain pins.
- Using `page.waitForEvent('domcontentloaded')` alongside `page.waitForResponse('/checkout/cart/updatePost')` cleanly avoids `page.waitForURL`'s trap of resolving immediately when reloading the same URL.

---

## Recommendations / Next Steps

- [ ] Verify hosted GitHub Actions PR CI (`e2e` Chromium 12/12 + 10 Serenity JSON reports, and `dependency-audit`) 100% green on the unmerged PR.
- [ ] Present unmerged PR evidence to owner (`Gary Brooks`) for merge authority.
- [ ] After explicit owner merge, verify exact-head `main` `e2e` run, live GitHub Pages HTTP 200, and exploratory Firefox/WebKit promotion telemetry; then synchronise portfolio handover `v27`, `registry.yml`, and `XPS-01` Outcome in separate support-repo PRs.

---

*Session logged: 2026-12-26. Author: Antigravity under Gary Brooks owner approval (`MAG-MAINT-09 v1`).*
