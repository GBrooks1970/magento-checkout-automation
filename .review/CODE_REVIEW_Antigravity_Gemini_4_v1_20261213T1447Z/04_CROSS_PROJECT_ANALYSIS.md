# Cross-Project Analysis (Single-Repository Cross-Cutting Review)

[<- Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T1447Z.md) | [Next: Recommendations ->](05_RECOMMENDATIONS.md)

**Reviewer:** AI assistant (Antigravity Gemini 4)
**Date:** 2026-12-13T14:47Z
**Reviewed Commit:** `main` @ `fa88bb1`

Per the template's single-repository customisation rules, this file examines cross-cutting alignment across the repository's internal subsystems: executable specifications (`features/`), Screenplay TypeScript runtime (`src/`), unit tests (`test/unit/`), Magento PHP fixtures (`app/code/Portfolio/`), Docker Compose infrastructure, GitHub Actions CI/bake pipelines, and Markdown documentation.

---

## 1. Tool-Agnostic Tests

- **Declarative Gherkin stays fully tool-agnostic:** None of the four `.feature` files in [features/](features/_manifest.md) mentions Playwright, Serenity/JS, CSS selectors, URLs, or waits, meaning the specifications could drive Cypress, WebdriverIO, or a future engine unchanged.
- **Screenplay Tasks mostly insulate Playwright behind `@serenity-js/web`:** Nine of the ten files in `src/tasks/` compose `@serenity-js/web` Interactions (`Click`, `Enter`, `Select`, `Navigate`, `Scroll`) and `@serenity-js/core` `Wait` without importing Playwright directly.
- **Three explicit Playwright coupling points exist:** [src/hooks/browser.hooks.ts](src/hooks/browser.hooks.ts) (browser/context lifecycle and `TRACE=on-failure`), [src/interactions/StabiliseCheckoutRoute.ts](src/interactions/StabiliseCheckoutRoute.ts) (`PlaywrightPage.current().nativePage()` for `waitForURL` and `goto`), and [src/tasks/RemoveFromCart.ts](src/tasks/RemoveFromCart.ts) (lines 8-18, `PlaywrightPage` imported directly inside `src/tasks/` for `waitForFunction`). Moving `WaitForCartPostHandler` into `src/interactions/` would keep Playwright confined strictly to `hooks/` and `interactions/`.

---

## 2. Code-Agnostic Tests

- **Specifications decouple from Magento internals and currency formatting:** Feature files express money as bare decimals (`"45.00"`, `"104.00"`, `"135.00"`) and assert subtotals rather than tax/shipping-coupled grand totals ([features/guest-checkout.feature](features/guest-checkout.feature) lines 24, 33, 39-41).
- **Test intent relies on two Magento-specific PHP test-fixture modules:** `payment-failure.feature` depends on [Portfolio_DeclinePayment](app/code/Portfolio/DeclinePayment/Observer/DeclineOrder.php), and cart-seeded Backgrounds depend on [Portfolio_CartSeed](app/code/Portfolio/CartSeed/Controller/Cart/Adopt.php). Both are clearly bounded as test fixtures in ADR-0005 and ADR-0006 rather than leaking implementation jargon into Gherkin.
- **Product-name coupling sits in one pure map:** [src/config/product-slugs.ts](src/config/product-slugs.ts) maps display names to Luma storefront URL slugs (`Push It Messenger Bag`, `Fusion Backpack`), isolating URL structure from feature files and unit-testing unknown-product error handling.

---

## 3. Single Source of Truth

- **Strong single sources for wait policy and GHCR image pins:** [src/config/wait-durations.ts](src/config/wait-durations.ts) owns all per-engine wait ceilings and Cucumber step timeouts, and [docker-compose.ci.yml](docker-compose.ci.yml) owns the exact `:tag@sha256:` baked store references resolved dynamically by [.github/workflows/ci.yml](.github/workflows/ci.yml) via `docker compose config --images`.
- **Fragmented scenario-count truth across CI and local verification:** `SERENITY_EXPECTED_SCENARIOS: 10` is defined once in [.github/workflows/ci.yml](.github/workflows/ci.yml) (line 52) for the aggregated Serenity JSON count, while local `npm run verify` ([package.json](package.json) line 14) asserts neither the 12 default scenarios nor the 7 smoke scenarios (`MAG-MAINT-03`).
- **Node version truth is split across three contradictory layers:** [package.json](package.json) declares `engines.node: ">=20"` and `@types/node: "^20.0.0"`, [.github/workflows/ci.yml](.github/workflows/ci.yml) floats to the latest Node via `node-version-file: 'package.json'` (Node 24 in December 2026), and prose in [docs/backlog.md](docs/backlog.md) (line 316) and [CHANGELOG.md](CHANGELOG.md) (line 35) still speaks of a "Node 20 CI contract".
- **Canonical status truth vs peripheral docs:** [docs/backlog.md](docs/backlog.md) v19 is authoritative, yet candidate counts, latest run IDs, and Question semantics are restated in [README.md](README.md), [docs/qa-strategy.md](docs/qa-strategy.md), [docs/screenplay-guide.md](docs/screenplay-guide.md), and [docs/architecture.md](docs/architecture.md), where they have drifted out of sync (Risk 6).

---

## 4. API Contract Compliance

- **Live Magento REST V1 consumption matches documented endpoints:** [src/api/MagentoApiClient.ts](src/api/MagentoApiClient.ts) interacts with four standard Magento 2 REST V1 endpoints: `POST /rest/V1/integration/admin/token`, `GET /rest/V1/products` (camelCase `searchCriteria`), `POST /rest/V1/guest-carts`, and `POST /rest/V1/guest-carts/{maskedId}/items`.
- **No runtime schema or shape validation at response boundaries:** Three JSON responses (`authenticate`, `skuForProduct`, `createGuestCart`) are cast with TypeScript `as` assertions only (lines 99, 130, 148; tracked as `MAG-MAINT-04`), and `MagentoApiClient` performs no OpenAPI/JSON-Schema validation against Magento's Swagger specification.
- **Unverified custom fixture contract:** [app/code/Portfolio/CartSeed/Controller/Cart/Adopt.php](app/code/Portfolio/CartSeed/Controller/Cart/Adopt.php) returns a structured JSON contract (`{ ok, quote_id, items_qty }` or `{ ok: false, error }`), yet [src/tasks/AdoptSeededCart.ts](src/tasks/AdoptSeededCart.ts) discards the HTTP status and response payload entirely (Risk 4).
- **Inconsistent REST transport layer:** Only `verifyProductIsAvailable` uses Serenity's `CallAnApi` (`@serenity-js/rest` / Axios); the remaining four calls use raw Node `fetch()` with no request timeout.

---

## 5. Screenplay Parity

- **Single-repo assessment:** Cross-stack Screenplay parity is `N/A - single-repository TypeScript Serenity/JS suite`; within this repository, internal parity across Screenplay layers is generally high, with three targeted inconsistencies:
- **Tasks vs Step Definitions boundary:** Most step definitions in [src/step-definitions/checkout.steps.ts](src/step-definitions/checkout.steps.ts) are crisp 3-line delegates to Tasks/Questions, whereas [src/step-definitions/background.steps.ts](src/step-definitions/background.steps.ts) (lines 30-38) performs imperative multi-call API orchestration directly in glue and [src/step-definitions/cart.steps.ts](src/step-definitions/cart.steps.ts) (lines 30-60) defines `NoteCachedCartCounter` and `ensureCartCount` inline.
- **Questions consistency:** `CartSubtotal`, `CartTotalQuantity`, `OrderSummary.subtotal`, and `PaymentError.text` serve hard assertions cleanly, while `CartItemCount` (`span.counter-number`) is retained solely for the soft-signal diagnostic logger (`NoteCachedCartCounter`) and is misdescribed in both [docs/screenplay-guide.md](docs/screenplay-guide.md) and [docs/architecture.md](docs/architecture.md).
- **Actors folder parity:** `src/actors/` contains only `.gitkeep` because actor casting lives in [src/hooks/browser.hooks.ts](src/hooks/browser.hooks.ts) due to Serenity/JS v3's synchronous `Cast.where` constraint; both [README.md](README.md) and [src/README.md](src/README.md) still describe `src/actors/` as active code.

---

## 6. Batch File Design

`N/A - this repository contains no .bat or .ps1 batch harness; automation entry points are package.json npm scripts, scripts/audit-ci.mjs, and GitHub Actions YAML workflows.`

Cross-cutting script observations for those entry points:
- [package.json](package.json) scripts (`test`, `test:smoke`, `test:report`, `test:unit`, `verify`, `audit:ci`) are concise, cross-platform, and compose cleanly, though `verify` omits dry-run scenario counts (`MAG-MAINT-03`) and none of the scripts clean `docs/reports/` before running (Risk 7).
- [scripts/audit-ci.mjs](scripts/audit-ci.mjs) uses Node built-ins only (`spawnSync`, `Atomics.wait`) with no extra dependencies, keeping the audited tree lean, but needs unit tests and an explicit owner decision on its fail-open exit `0` policy (`MAG-MAINT-06`).
- [.github/workflows/ci.yml](.github/workflows/ci.yml) keeps substantial verdict logic inline in bash (preflight image check, loopback check, Serenity JSON guard) rather than testable Node scripts (`MAG-MAINT-07`, `MAG-MAINT-08`).

---

## 7. Documentation Alignment

- **Canonical backlog (`docs/backlog.md` v19) is thorough and current, but peripheral docs lag:** Five open unauthorised candidates (`MAG-MAINT-03`, `04`, `06`, `07`, `08`) and both December main runs (`48332402863` and `48335539543`) are recorded accurately in [docs/backlog.md](docs/backlog.md), whereas [README.md](README.md) still reports only two candidates and only the first December run.
- **Operational instructions conflict across guides:** [docs/qa-strategy.md](docs/qa-strategy.md) (lines 156-157) gives a single-feature CLI command that [cucumber.js](cucumber.js) (lines 38-39) and [README.md](README.md) (lines 161-163) explicitly warn does not restrict execution; CI's `magento.test` WebKit setup is undocumented for local runs.
- **Technical reference inaccuracies in architecture and Screenplay guides:** `CartItemCount`, `CartTotalQuantity`, `productSlugs` location, `shippingMethodNextButton` selector, `verify` pipeline steps, and the "Cypress" typo in [docs/dependency-audit-policy.md](docs/dependency-audit-policy.md) (line 83) contradict the code.
- **Historical trackers left unclosed:** [CHANGELOG.md](CHANGELOG.md) stops at 2026-07-20, [docs/planning/README.md](docs/planning/README.md) / [docs/planning/proposals/README.md](docs/planning/proposals/README.md) still mark delivered proposals `0002` and `0003` as `Accepted (sketch)`, and `docs/qa-strategy.md`'s promotion tracker has not been refreshed since `2026-08-03`. See the full matrix in [Annex: Metrics](ANNEX/METRICS.md#documentation-alignment-matrix-against-docsbacklogmd-v19).

---

## 8. Logging Alignment

- **Disciplined stdout protection:** Following the empty-report incident (PR #19), stdout is reserved strictly for `@serenity-js/cucumber` (which delegates console narrative to Serenity's `ConsoleReporter`), and all diagnostic warnings write to stderr via `console.warn`.
- **Consistent structured warning prefixes in runtime diagnostics:** `src/` uses clear, greppable stderr tags: `[R-08 soft signal]` ([src/step-definitions/cart.steps.ts](src/step-definitions/cart.steps.ts) lines 36, 43), `[MAG-15 route recovery]` and `[MAG-15 bootstrap recovery]` ([src/interactions/StabiliseCheckoutRoute.ts](src/interactions/StabiliseCheckoutRoute.ts) lines 33, 47 -- parsed by CI's `grep -c "\[MAG-15 "` in [.github/workflows/ci.yml](.github/workflows/ci.yml) line 385), and `[browser.hooks]` gated behind `process.env.DEBUG` ([src/hooks/browser.hooks.ts](src/hooks/browser.hooks.ts) line 148).
- **Consistent CLI gate prefixes in `audit-ci.mjs`:** [scripts/audit-ci.mjs](scripts/audit-ci.mjs) prefixes all stdout/stderr lines with `audit:ci OK`, `audit:ci FAIL`, `audit:ci WARN`, or `audit:ci - attempt N/3`.
- **Minor observability gap:** `AdoptSeededCart` and `MagentoApiClient` log nothing on normal calls (and raw `fetch()` cart seeding is invisible in Serenity's `ConsoleReporter` narrative), while silent fallbacks on invalid `SCREENSHOTS`/`TRACE` env vars emit no warning at all.

---

## 9. Test Coverage Metrics

- **E2E specification coverage:** 4 feature files, 12 executable scenarios (9 standalone + 1 three-row Scenario Outline), 94 steps in `default`; 7 non-ordering scenarios, 43 steps in `smoke`; 0 `@deferred` scenarios. Verified locally via `cucumber-js --dry-run` (all bindings resolved, 0 undefined, 0 ambiguous).
- **Unit policy coverage:** 6 test files under `test/unit/` running **20 tests across 11 `node:test` suites** in ~1.28 s, covering `browserEngine`, `waitPolicyFor`, `resolveMode`, `isLocalhostTarget`, `artifactSlug`, `productSlug`, `scenarioFailed`, `traceDisposition`, `videoDisposition`, `routeRecovery`, and `needsBootstrapReload`.
- **Uncovered production/tooling logic:** 0 automated unit tests cover [scripts/audit-ci.mjs](scripts/audit-ci.mjs), the three inline CI verdict guards in [.github/workflows/ci.yml](.github/workflows/ci.yml), response-shape parsing in [src/api/MagentoApiClient.ts](src/api/MagentoApiClient.ts), or the two Magento PHP test-fixture modules ([Portfolio_DeclinePayment](app/code/Portfolio/DeclinePayment/) and [Portfolio_CartSeed](app/code/Portfolio/CartSeed/)).
- **Cross-browser status (from tracked CI records, not executed locally):** Required Chromium 12/12 passing (`48335539543`); exploratory Firefox 12/12 passing (`48335539543`); exploratory WebKit 11/12 passing with recurring 45 s cart-removal timeout (`42717430993`, `48335539543`).

---

[<- Previous: Project Review](03_PROJECT_REVIEWS/PROJECT_001_magento-checkout-automation.md) | [Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T1447Z.md) | [Next: Recommendations ->](05_RECOMMENDATIONS.md)
