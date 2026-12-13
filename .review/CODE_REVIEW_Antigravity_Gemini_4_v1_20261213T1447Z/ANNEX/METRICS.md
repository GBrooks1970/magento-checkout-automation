# Annex: Empirical Metrics, Audit Ledger, and Documentation Alignment Matrix

[<- Back to Index](../00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T1447Z.md)

**Reviewer:** AI assistant (Antigravity Gemini 4)
**Date:** 2026-12-13T14:47Z
**Reviewed Commit:** `main` @ `fa88bb1`

---

## Repository Size and Inventory Metrics

| Category | File Count | Total Lines | Notes |
|---|---:|---:|---|
| TypeScript & Node scripts (`src/`, `test/`, `scripts/`) | 41 | 1,672 | Includes 33 `src/**/*.ts`, 7 `test/unit/**/*.ts`, 1 `scripts/audit-ci.mjs` |
| Magento PHP / XML / JS fixture modules (`app/code/Portfolio/`) | 18 | 499 | `Portfolio_CartSeed` (6 files) + `Portfolio_DeclinePayment` (12 files) |
| Executable Gherkin specifications (`features/*.feature`) | 4 | 102 | 12 executable scenarios / 94 steps (`default`); 7 scenarios / 43 steps (`smoke`); 0 `@deferred` |
| Unit tests (`test/unit/*.test.ts`) | 6 | 227 | 20 tests across 11 `node:test` suites (plus `test/unit/_all.ts`) |
| GitHub Actions workflows (`.github/workflows/`) | 2 | 898 | `ci.yml` (536 lines), `bake.yml` (362 lines); 9 SHA-pinned `uses:` entries |
| Docker definitions | 5 | 278 | `docker-compose.yml`, `docker-compose.ci.yml`, `Dockerfile.store-app`, `Dockerfile.store-db`, `docker/nginx/default.conf` |
| Local `docs/reports/` accumulated artefacts (gitignored) | 1,712 | N/A | Empirical observation: 1,030 `.json`, 681 `.png`, 1 `.gitkeep` (55.24 MB total) |

---

## Local Docker-Free Validation Results

Environment: Windows host, Node `v24.18.0`, npm `11.16.0`, commit `main` @ `fa88bb1`.

| Command | Exit Code | Key Output Summary |
|---|---:|---|
| `npm run verify` | `0` | Passed all five stages: `tsc --noEmit` (0 errors); `npm run test:unit` (20/20 passed, 11 suites, 1,278.86 ms); `npm run audit:ci` (`audit:ci OK - 0 high/critical (moderate 0, low 0).`); `cucumber-js --profile default --dry-run` (12 scenarios: 4 Cart, 2 Validation, 5 Guest checkout, 1 Payment failure); `cucumber-js --profile smoke --dry-run` (7 scenarios: 4 Cart, 2 Validation, 1 Guest checkout). |
| `npm audit` | `0` | `found 0 vulnerabilities` |
| `npm outdated` | `1` | 13 direct devDependencies behind latest (detailed below; npm exits 1 whenever outdated packages exist). |
| `git grep` secret scan | `0` | Zero committed tokens, private keys, or cloud credentials in tracked source/config/docs. |
| Live Docker E2E (`npm test`, `npm run test:smoke`, `npm run test:report`) | N/A | Not executed (Docker-free review scope). |

---

## Outdated Direct Dependencies (`npm outdated`)

| Package | Current | Wanted | Latest | Pinning / Override Context |
|---|---|---|---|---|
| `@cucumber/cucumber` | `12.9.0` | `12.9.0` | `13.3.0` | Exact pin; `@serenity-js/cucumber@3.43.2` peer range caps at `^12.0.0`; scoped `overrides` forces `glob: "14.0.9"` (resolving `minimatch@11.0.12`). |
| `@playwright/test` | `1.60.0` | `1.60.0` | `1.66.0` | Exact pin; forced CI `test` job onto `ubuntu-24.04` in `MAG-MAINT-01`. |
| `playwright` | `1.60.0` | `1.60.0` | `1.66.0` | Exact pin; kept in lockstep with `@playwright/test`. |
| `@serenity-js/assertions` | `3.43.2` | `3.43.2` | `3.49.1` | Exact pin across all 8 `@serenity-js/*` packages; internal `axios@1.16.0` overridden to `1.21.0`. |
| `@serenity-js/console-reporter` | `3.43.2` | `3.43.2` | `3.49.1` | Exact pin (coherent Serenity stack). |
| `@serenity-js/core` | `3.43.2` | `3.43.2` | `3.49.1` | Exact pin (coherent Serenity stack). |
| `@serenity-js/cucumber` | `3.43.2` | `3.43.2` | `3.49.1` | Exact pin (coherent Serenity stack). |
| `@serenity-js/playwright` | `3.43.2` | `3.43.2` | `3.49.1` | Exact pin (coherent Serenity stack). |
| `@serenity-js/rest` | `3.43.2` | `3.43.2` | `3.49.1` | Exact pin (coherent Serenity stack). |
| `@serenity-js/serenity-bdd` | `3.43.2` | `3.43.2` | `3.49.1` | Exact pin (coherent Serenity stack). |
| `@serenity-js/web` | `3.43.2` | `3.43.2` | `3.49.1` | Exact pin (coherent Serenity stack). |
| `@types/node` | `20.19.41` | `20.19.43` | `26.6.12` | Declared `^20.0.0`, while CI currently resolves Node 24 via `engines.node: ">=20"`. |
| `typescript` | `5.9.3` | `5.9.3` | `7.0.2` | Declared `^5.3.0`; clean under `tsc --noEmit`. |

Active `package.json` `overrides` (lines 33-38):
- `"axios": "1.21.0"` (root override)
- `"brace-expansion": "5.0.12"` (root override)
- `"@cucumber/cucumber@12.9.0": { "glob": "14.0.9" }` (scoped cross-major override over declared `^13.0.0`, resolving `minimatch@11.0.12`)

---

## Documentation Alignment Matrix Against `docs/backlog.md` v19

| File | Line(s) | Claim in Document | Canonical Reality (`docs/backlog.md` v19 / Live Code) | Conflict Type |
|---|---|---|---|---|
| [README.md](README.md) | 17-18 | "MAG-MAINT-03 and MAG-MAINT-04 remain candidates." | `docs/backlog.md` v19 (lines 8-12, 35, 1083) records **5** candidates: `MAG-MAINT-07` (MEDIUM) + `MAG-MAINT-03`, `04`, `06`, `08` (LOW). | Direct backlog contradiction |
| [README.md](README.md) | 236-240 | Cites only 9 Dec repair run `48332402863` (WebKit 9/12). | `docs/backlog.md` (lines 59, 198-202, 1094) also records subsequent 9 Dec workflow-merge run `48335539543` (WebKit 11/12). | Stale status omission |
| [README.md](README.md) | 105-124 | Lists `ProceedThroughCheckout`, `TheOrderConfirmation`, `TheCartTotal`, active `src/actors/`; omits `src/config/`, `src/hooks/`, `app/code/Portfolio/`, `scripts/`, `test/unit/`; says `ci.yml` reindexes/flushes cache. | Actual symbols are `ProceedToCheckout`, `CartTotalQuantity`, `OrderSummary`; `src/actors/` is `.gitkeep` only; `bake.yml` (not `ci.yml`) reindexes/flushes cache. | Code/layout drift |
| [README.md](README.md) | 179-188, 223-231 | Env table omits `TRACE`; claims invalid `BROWSER` fails at `BeforeAll`; ADR list omits ADR-0007. | `TRACE=on-failure` is implemented in `browser.hooks.ts` (line 57); `BROWSER` fails at module import (`wait-durations.ts` line 63); ADR-0007 exists. | Incomplete / inaccurate |
| [docs/qa-strategy.md](docs/qa-strategy.md) | 156-157 | Instructs `npx cucumber-js --profile default features/guest-checkout.feature` to run a single feature. | `cucumber.js` (lines 38-39), `README.md` (lines 161-163), and `docs/backlog.md` (line 450) warn CLI path filters do not override `default`'s `paths` glob. | Direct operational contradiction |
| [docs/qa-strategy.md](docs/qa-strategy.md) | 4, 24, 38-45, 119-126, 179-194, 205-214 | `Last Updated: 2026-06-10`; omits `@usesDeclineModule`; claims CI enforces `tsc --noEmit` and omits `test:unit`/`audit:ci`; promotion tracker frozen at `2026-08-03`; CI recipe uses bare tags and `localhost:8080`; Section 7 says "Nothing is currently open". | `payment-failure.feature` has `@usesDeclineModule`; CI `audit` omits `tsc --noEmit`; CI uses `@sha256:` digests and `magento.test:8080`; 5 backlog candidates are open. | Multi-section drift |
| [docs/screenplay-guide.md](docs/screenplay-guide.md) | 152-153, 172, 209-238 | Claims `CartItemCount()` reads server-rendered rows, `CartTotalQuantity()` returns string `"3"`, `productSlugs` is in `StorefrontPage.ts`, `shippingMethodNextButton` is `button[data-role="opc-continue"]`, and shows `Duration.ofSeconds(15)`. | `CartItemCount()` reads `span.counter-number` (header cache); `CartTotalQuantity()` returns `number`; slugs live in `src/config/product-slugs.ts`; selector is `.action.primary[data-role="opc-continue"]`; waits use `waitFor.*`. | Factual code inaccuracies |
| [docs/architecture.md](docs/architecture.md) | 49, 81, 97, 115-123, 150 | Omits `audit:ci` from `verify`; claims `CartItemCount.ts` reads server-rendered rows; omits `docs/implementation-plans/`, `walkthroughs/`, `dependency-audit-policy.md`. | `verify` runs `audit:ci`; `CartItemCount` reads header cache; those docs exist on `main`. | Code/layout drift |
| [CHANGELOG.md](CHANGELOG.md) | 10-37 | `[Unreleased]` ends at 2026-07-20 (Item #15, Axios 1.18.1). | Missing August CODEX-01..10/SEC-01, November MAG-MAINT-01/02/Phase 4, and December MAG-MAINT-05/workflow releases. | 5-month changelog lag |
| [docs/planning/README.md](docs/planning/README.md) & [proposals/README.md](docs/planning/proposals/README.md) | 56-57 / 23-24 | Proposals `0002` (#13) and `0003` (#14) listed as `Accepted (sketch)`. | Both delivered and marked DONE on 2026-07-17 in `docs/backlog.md`. | Stale planning status |
| [docs/dependency-audit-policy.md](docs/dependency-audit-policy.md) | 83 | States `"the Cypress/Serenity pins are untouched"`. | Repository uses Playwright, not Cypress. | Copy-paste error |
| [src/README.md](src/README.md) | 22-35 | Lists `ProceedThroughCheckout`, `TheCartTotal`, `TheOrderConfirmation`, active `actors/`; omits `config/`, `hooks/`. | Legacy names do not exist; `actors/` is empty `.gitkeep`; `config/` and `hooks/` hold core runtime logic. | Legacy scaffold drift |
| [declinepayment-method.js](app/code/Portfolio/DeclinePayment/view/frontend/web/js/view/payment/method-renderer/declinepayment-method.js) | 7-8 | States placing the order "hits our gateway command, which declines". | `DeclineCommand.php` is inert; `Observer/DeclineOrder.php` forces the decline. | Stale comment |

---

[<- Previous: Migration Plans](../07_MIGRATION_PLANS.md) | [Back to Index](../00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T1447Z.md)
