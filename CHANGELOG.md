# Changelog

All notable changes to magento-checkout-automation will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Added

- **MAG-MAINT-09 / XPS-01 Tranche 3 (2026-12-26):**
  - Added `.nvmrc` pinning CI to Node 24 LTS (`M-2(a)`) and aligned `engines.node` to
    `"^22.22.2 || ^24.15.0 || >=26"`.
  - Added `.github/workflows/dependency-audit.yml` (`XPS-01` Decision D6): weekly Monday 06:00 UTC,
    manual dispatch, and PR path-triggered read-only dependency audit with JSON evidence artefacts.
  - Added `config/expected-counts.json` as the single source of truth for scenario and Serenity JSON
    counts (`12` default / `7` smoke / `10` Serenity report documents).
  - Added fail-closed, unit-tested Node verdict and hygiene scripts (`scripts/verify-dry-runs.mjs`,
    `scripts/clean-reports.mjs`, `scripts/check-ghcr-images.mjs`, `scripts/check-serenity-reports.mjs`,
    `scripts/check-compose-loopback.mjs`) with failing negative controls across 57 `node:test` units.
  - Added hand-written Magento REST V1 runtime response guards (`src/api/magento-response-guards.ts`),
    `AbortSignal.timeout` ceilings in `MagentoApiClient`, `SeedGuestCart` / `VerifyCartSeedAdoption`
    `{ ok: true }` checks, `SubmitCartQuantityUpdate` POST+reload sync, `WaitForCartPostHandler`,
    `VerifyCartQuantity`, `NoteCachedCartCounter`, boundary-safe `exactMoneyPattern` / numeric
    order-number oracles (`src/config/money-match.ts`), CSS escaping (`src/config/css-escape.ts`),
    `BASE_URL` trailing-slash normalisation (`src/config/base-url.ts`), `SERENITY_ARCHIVE=off`
    dry-run hygiene (`src/config/serenity-archive.ts`), and `try/finally` trace teardown
    (`src/hooks/trace-finalise.ts`).
- **December maintenance (`LIFECYCLE-P7-B2`, PR #74, 2026-12-09):** Added repo-local implementation
  plan template, `_index.md` governance workflow, and Development Workflow section in `README.md`.
- **August review wave (`CODEX-01..10`, `SEC-01`, PRs #54–#61, 2026-08-01–2026-08-03):** Added
  loopback-only storefront binding (`127.0.0.1:8080`), `scripts/audit-ci.mjs` (`SEC-01`),
  `test/unit/` `node:test` suite (`CODEX-05`/`06`), SHA-pinned GitHub Actions (`CODEX-08`),
  digest-pinned GHCR store images (`CODEX-09`), and observable `MAG-15 promotion` CI run summaries
  (`CODEX-10`).
- Added a central, engine-aware wait policy for Chromium, Firefox, and WebKit, including semantic
  Serenity wait tiers, route-transition ceilings, and Cucumber step timeouts (backlog Item #15).
- Added observable checkout-route recovery for exploratory Firefox/WebKit runs and WebKit's stuck
  Knockout-bootstrap fallback. Each fallback writes `[MAG-15 ... recovery]` telemetry for promotion
  decisions; Chromium remains strict.

### Changed

- **MAG-MAINT-09 / XPS-01 Tranche 3 (2026-12-26):**
  - Upgraded the coherent test toolchain (`M-1(a)`): `@serenity-js/*` (`3.43.2 -> 3.50.0`),
    `playwright` / `@playwright/test` (`1.60.0 -> 1.66.1`), `@cucumber/cucumber` (`12.9.0 -> 13.3.0`),
    and `@types/node` (`^20.0.0 -> 24.19.5`), retiring all three legacy overrides and adding one
    parent-scoped patch override `"@cucumber/cucumber@13.3.0": { "semver": "7.8.6" }` (clearing
    `GHSA-rfgr-cjwv-66j6` to 0 prod / 0 total vulnerabilities).
  - Refactored `scripts/audit-ci.mjs` (`MAG-MAINT-06` / `M-3(a)`) to fail closed (exit `1`) after 3
    inconclusive retries on missing/malformed audit JSON.
  - Upgraded `.github/workflows/ci.yml` (`audit` job now runs full `npm run verify`; preflight and
    report guards call unit-tested scripts; `deploy-pages` checks `github-pages` artefact presence
    with `timeout-minutes: 5`) and refreshed all GitHub Actions across `ci.yml`, `bake.yml`, and
    `dependency-audit.yml` to verified 40-char Node 24 native SHAs with `persist-credentials: false`.
  - Digest-pinned all six Compose runtime images (`docker-compose.yml`) and both store Dockerfiles
    (`Dockerfile.store-app`, `Dockerfile.store-db`) to verified multi-arch OCI digests (`M-4(a)`).
  - Enabled `noUnusedLocals` and `noUnusedParameters` in `tsconfig.json`; reconciled all repository
    documentation against `docs/backlog.md` v20.
- **November & December maintenance (`MAG-MAINT-01`, `02`, `05`, Phase 4 WebKit, PRs #68–#75):**
  Pinned `test` job to `ubuntu-24.04`, added `magento.test` loopback hostname for WebKit session
  cookies (taking WebKit from 0/12 to 11/12), and remediated Axios, brace-expansion, and
  glob/minimatch advisories.
- Changed every task/step explicit wait to consume semantic policy tiers instead of scattered
  Chromium-tuned `Duration.ofSeconds(...)` literals.
- Changed hard cart-count assertions to sum server-rendered cart-row quantities; the asynchronous
  header customer-data counter remains a non-failing diagnostic signal.

### Fixed

- **MAG-MAINT-09 / XPS-01 Tranche 3 (2026-12-26):**
  - Fixed `UpdateCartQuantity` pre-reload stale-DOM race, decoupled `RemoveFromCart` from
    `CartPage.emptyCartMessage` (now waits for `deleteButtonFor(name)` absence), guarded
    `StabiliseCheckoutRoute` against redundant double reloads after route recovery, authenticated
    `MagentoApi` before Playwright launch in `BeforeAll`, and wrapped `context.tracing.stop()` in
    `try/finally` so `context.close()` always runs.
  - Fixed documentation contradictions across `README.md`, `docs/qa-strategy.md`,
    `docs/screenplay-guide.md`, `docs/architecture.md`, `docs/docker-magento-setup.md`,
    `docs/dependency-audit-policy.md`, `docs/planning/`, and `src/README.md`.
- Fixed Firefox add-to-cart and WebKit state-selector visibility failures by scrolling elements
  that were rendered but outside the viewport before applying Serenity's visibility assertion.
- Fixed intermittent Firefox/WebKit cart-to-checkout stalls without concealing them from CI:
  exploratory legs recover visibly, remain non-blocking, and require three consecutive 12/12,
  zero-recovery eligible runs before promotion.
- Fixed three moderate Axios advisories (2026-07-20) via an Axios override (later retired by the
  `MAG-MAINT-09` Serenity/JS 3.50.0 upgrade).

## [1.0.0] — 2026-06-19

Cuts the `[Unreleased]` content accumulated since `[0.3.0]`: the original 12-item close-out
(Items #1, #3, #5–#11) plus the MIT licence (P-04) and the MAG-C05..C11/Items #13–#14 wave
(PR #37, 2026-07-17) — `package.json`'s version has read `1.0.0` since before this cut; this
section is the first CHANGELOG release to match it. Some entries below postdate 2026-06-19 (the
original close-out date, retained as the cut's anchor point) — Keep a Changelog does not require
every entry's own date to match the release date, only that the release date itself is accurate
for when the cut was made.

### Added

- Added the owner-approved MIT licence (`LICENSE`), matching package/lock metadata, a bounded README
  licence statement, and an implementation record under portfolio backlog P-04 / decision D-03.
- Added `docs/templates/` containing seven amended project-specific document templates:
  `decision-record`, `qa-strategy`, `screenplay-guide`, `stack-architecture`, `backlog`,
  `implementation-log`, and `changelog`
- Added populated live docs: `docs/architecture.md`, `docs/screenplay-guide.md`,
  `docs/qa-strategy.md`, `docs/backlog.md`
- Added `CHANGELOG.md`
- Added `docs/implementation-logs/2026-06-02_phases-1-3.md` recording the Phase 1–3 session

- Added `docs/implementation-logs/2026-06-02_live-smoke-test.md` recording the first live run against a public Magento sandbox (Magebit), validating the methodology and identifying new blockers
- Added backlog Items #8 (browser-lifecycle defect — fixed), #9 (order-scenario tagging + smoke profile — done), and #10 (live-run selector/timeout drift), discovered by the live smoke test
- Added `@placesOrder` tag to the two order-placing scenarios in `features/guest-checkout.feature`
- Added a `smoke` profile to `cucumber.js` (`tags: 'not @deferred and not @placesOrder'`) for safe read-only runs against shared stores
- Added a `test:smoke` npm script (`cucumber-js --profile smoke`) (backlog Item #7)
- Added `docs/docker-magento-setup.md` — the Dockerised Magento bring-up runbook (Composer auth, create-project with Luma sample data, `setup:install`, `sampledata:deploy`, reindex, cache flush, run), documenting the Adobe Marketplace auth-keys requirement, the ~30-minute/≥6 GB cost, and first-bring-up validation risks (backlog Item #1)

- Added `docker/nginx/default.conf` — a test-target nginx vhost that serves Magento over plain HTTP on `:8000` (host `:8080`), overriding the upstream image's HTTP→HTTPS redirect so `BASE_URL=http://localhost:8080` works without self-signed-cert handling. Bind-mounted by `docker-compose.yml` (backlog Item #1)
- Added `auth.json` to `.gitignore` — Magento Marketplace Composer credentials must never be committed (backlog Item #1)

- Added `src/questions/OrderSummary.ts` and a `the order summary subtotal should be "…"` step — the guest-checkout quantity outline now verifies the subtotal on the checkout Order Summary sidebar (the only Luma 2.4.8 surface that exposes order totals), asserted at the payment step before the order is placed (backlog Item #11)
- Added `CheckoutPage.checkMoneyOrderLabel` and `CheckoutPage.orderSummarySubtotal` PageElements; first full `@placesOrder` end-to-end run is green — 4/4 scenarios, 40/40 steps, placing real orders against the Docker store (backlog Item #11)

- Added admin authentication and real product verification to `src/api/MagentoApiClient.ts`: `MagentoApi.authenticate()` resolves an admin bearer token once per run (prefers `MAGENTO_ADMIN_TOKEN`, else mints one via `POST /rest/V1/integration/admin/token` from `MAGENTO_ADMIN_USERNAME`/`MAGENTO_ADMIN_PASSWORD`), and `verifyProductIsAvailable(name, price)` queries the REST catalogue API (`/products` filtered by name) and asserts HTTP 200, `total_count > 0`, the matched name, and the price (backlog Item #3)
- Added `docs/admin-api-token-guide.md` — a pedagogical guide to Magento admin API tokens: the bearer-vs-integration token types, the mandatory 2.4.x admin-2FA gotcha and the test-target fix, mint/use commands (PowerShell + curl), the verified product lookup, the #3 wiring plan, and a security checklist (backlog Item #3)

### Changed

- Changed `src/step-definitions/background.steps.ts` — the `a product "…" priced at "…" is available` step is now **API-driven**: it calls `MagentoApi.verifyProductIsAvailable` instead of navigating the storefront UI, realising the "API setup, UI assertion" pattern (ADR-0003). The UI fallback (`Navigate`/`StorefrontPage`) was removed (backlog Item #3)
- Changed `src/hooks/browser.hooks.ts` — resolve the admin token once in `BeforeAll` (`MagentoApi.authenticate()`) and grant the actor the `CallAnApi` ability alongside `BrowseTheWebWithPlaywright`, so API and UI abilities coexist on the same actor (backlog Item #3)
- Changed `docs/adr/0003-api-driven-test-data-setup.md` — marked Implemented; replaced the stub/UI-fallback "Concrete detail" with the real wiring: the camelCase `searchCriteria[filterGroups]`/`conditionType` query, the bearer-token auth flow, the response shape, and the four assertions, verified against the Docker store (backlog Item #3)
- Changed `README.md` — added an Environment variables table documenting `MAGENTO_ADMIN_TOKEN` / `MAGENTO_ADMIN_USERNAME` / `MAGENTO_ADMIN_PASSWORD` (and `BASE_URL` / `HEADLESS`), and the admin-2FA caveat (backlog Item #3)
- Changed `docs/docker-magento-setup.md` — added step 6c (disable the two admin-2FA modules on the test target) so the REST admin-token endpoint works for API-driven setup; flagged test-target-only with a reversal command (backlog Item #3)
- Changed `docker-compose.yml` — raised the OpenSearch healthcheck `start_period` from `5s` to `60s`. OpenSearch takes ~50s to boot, longer than `retries × interval` (6 × 5s = 30s), so a cold `compose up` aborted with "opensearch is unhealthy" and `phpfpm`/`app` never started, forcing a second `compose up`. A single cold bring-up now succeeds to all-healthy + storefront HTTP 200 (validated 2026-06-06; smoke 7/7, `@placesOrder` 4/4 unaffected)
- Changed `docker-compose.yml` — replaced the unpinned skeleton with a pinned, healthchecked infrastructure stack derived from Mark Shust's docker-magento v53.0.0 (nginx 1.28, PHP 8.4-FPM, MariaDB 11.4, Valkey 8.1, OpenSearch 3, RabbitMQ 4.2), storefront on `:8080`, developer-only services and host mounts dropped. The `app` service bind-mounts the HTTP vhost override. **Validated end-to-end on 2026-06-03**: brings up a working Magento 2.4.8 store with 2040 Luma products (backlog Item #1)
- Changed `docs/docker-magento-setup.md` — rewritten from a theoretical plan into the **validated** bring-up procedure: corrected version pin to 2.4.8, documented the project-root `auth.json` requirement for `sampledata:deploy`, the Git-Bash path-mangling workaround, the `nginx.conf` copy step, and recorded the test-isolation defect surfaced by the first clean-store run (backlog Items #1, #10)
- Changed `docs/backlog.md` — Item #1 marked validated (store stands up green); Item #10 updated: the cart-count "8" is a real cross-scenario test-isolation bug, not shared-demo contamination as previously assumed
- Changed `.github/workflows/ci.yml` — reconciled with the real compose service names (`phpfpm`/`app`, not `magento`), added Composer-auth and install steps referencing the runbook and `MAGENTO_PUBLIC_KEY`/`MAGENTO_PRIVATE_KEY` secrets, and set `BASE_URL=http://localhost:8080` for the run (backlog Item #1)
- Changed cart/checkout selectors and assertions to match live Luma 2.4.8, taking smoke from 5 to 42 of 44 steps (5 of 7 scenarios green) against the Docker store (backlog Item #10): cart subtotal `.totals.sub .price` (+ the subtotal step now views the cart first); cart-row quantity/delete scoped via the product photo link `a[title=…]` and `tbody.cart.item` (the delete link is in a sibling `tr.item-actions`); count assertions poll with `Wait.until` to ride out the async cart-counter refresh; "should not advance to payment" asserts the payment section is not visible rather than the flaky email-field visibility. The two checkout-validation "see a validation message" scenarios remain open pending a spec decision (documented in the backlog and the setup runbook)
- Changed `docs/docker-magento-setup.md` — added the `checkout/cart_link/use_qty=1` configuration step (header cart counter shows total quantity, matching the "cart should contain N items" semantics)

- Changed `README.md` — replaced the "Running the suite" placeholder with documented run paths: the live read-only smoke (`BASE_URL=https://magento2-demo.magebit.com npm run test:smoke`, including the tag-scoping safety note and a Windows PowerShell variant) and the Docker full-suite path; added the `npx playwright install chromium` step, a "Continuous integration" section, and an updated "Status" reflecting the validated live methodology (backlog Item #7)

- Changed `src/hooks/browser.hooks.ts` — launch the browser once in `BeforeAll` and close it in `AfterAll`, keeping `engage(Cast.where(...))` per-scenario in `Before`. Fixes a lifecycle defect where only the first scenario per run passed and all others failed at first navigation with "Target page, context or browser has been closed" (backlog Item #8)
- Changed `src/interactions/CartPage.ts` — `proceedToCheckoutButton` now uses `button[data-role="proceed-to-checkout"]` instead of the ambiguous `button.action.primary.checkout`, which also matched the header mini-cart button and caused a Playwright strict-mode violation on live Luma (backlog Item #10)
- Changed `src/interactions/CheckoutPage.ts` — `placeOrderButton` scoped to `.payment-method-content` to remove the same latent selector ambiguity (backlog Item #10)
- Changed `src/hooks/browser.hooks.ts` — added `setDefaultTimeout(30 s)` so live Magento steps (network + Knockout.js re-renders) no longer hit Cucumber's 5 s default (backlog Item #10)
- Changed `src/tasks/ProceedToCheckout.ts` — checkout email-field wait raised to `Wait.upTo(20 s)` for the heavy Knockout.js checkout render (backlog Item #10)
- Changed `docs/adr/0002-use-serenity-js.md` — corrected the browser-hook example and accompanying note, which previously showed the per-`Before` launch/close pattern (proven defective by Item #8) and asserted it was canonical; now shows the launch-once `BeforeAll`/`Before`/`AfterAll` pattern (backlog Item #5)

- Changed `docs/gherkin-style-guide.md` — replaced the before/after worked-example placeholder with a real refactor: a bloated imperative scenario rewritten into the actual `Complete a guest order with valid details` scenario, with commentary mapping each change to a documented principle (backlog Item #6)

- Changed `src/tasks/ProvidePaymentDetails.ts` — selects Check / Money Order via the visible `label[for="checkmo"]` rather than the radio input, which Luma renders zero-size/`display:none` (never `isVisible()`); waits `upTo(15 s)` for the AJAX-rendered payment step (backlog Item #11)
- Changed `src/tasks/PlaceTheOrder.ts` — waits `upTo(20 s)` for the order confirmation, since placing the order is an AJAX submit followed by a redirect that exceeds Serenity's 5 s default (backlog Item #11)
- Changed `src/interactions/CheckoutPage.ts` — fixed `orderNumber` to `.checkout-success p span` (Luma renders the id as `Your order # is: <span>…</span>`; there is no `.order-number` element) and replaced the unsatisfiable success-page `orderSubtotal` with `orderSummarySubtotal` reading the checkout Order Summary (the success page carries no totals) (backlog Item #11)
- Changed `features/guest-checkout.feature` — rewrote the "Order multiple quantities" outline into explicit checkout steps that assert the subtotal on the Order Summary at the payment step before placing the order (backlog Item #11)

- Added trace + video capture on scenario failure, gated off by default behind `TRACE=on-failure` (backlog Item #13, PR #37): a failed scenario gets a freshly-created, isolated Playwright context/page with tracing and video recording; artefacts are co-located with the Serenity JSON reports (`docs/reports/traces/`, `docs/reports/videos/`) and deleted on pass, so a default (or CI) run is byte-for-byte unchanged.
- Added a cross-browser CI matrix over Chromium (required), Firefox, and WebKit (non-blocking), parameterised by a `BROWSER` env var in `src/hooks/browser.hooks.ts` (backlog Item #14, PR #37). Real, documented engine-specific timing drift surfaced on Firefox (one scenario) and WebKit (pervasive) — see `docs/backlog.md` Item #14 for the triage record; not blind-fixed.
- Added a `SERENITY_EXPECTED_SCENARIOS` workflow-level env var strengthening the CI Serenity-JSON guard from "at least one non-empty file" to an exact expected scenario-document count (MAG-C09, PR #37), guarding against a recurrence of the empty-shell report defect (PRs #18/#19).
- Changed `package.json` `engines.node` from `>=18` (EOL) to `>=20`, matching CI, and documented the Node 20+ floor in the README run instructions (MAG-C08, PR #37).
- Changed `@cucumber/cucumber` from `11.3.0` to `12.9.0`, clearing 5 moderate `npm audit` advisories (`uuid` via `@cucumber/gherkin*`/`@cucumber/messages`); `@serenity-js/cucumber@3.43.2`'s peer range already covered `^12.0.0`, no Serenity package bump needed (MAG-C11, PR #37).
- Fixed the one HIGH `npm audit` advisory (`form-data` CRLF injection, GHSA-hmw2-7cc7-3qxx) via a non-breaking lockfile-only bump to `form-data@4.0.6` (MAG-C05, PR #37).

---

## [0.3.0] — 2026-06-02

Screenplay layer implementation — all tasks, interactions, questions, and step definitions.

### Added

- Added `src/interactions/StorefrontPage.ts`, `CartPage.ts`, `CheckoutPage.ts` — PageElement definitions for the product, cart, and checkout pages
- Added `src/tasks/AddToCart.ts`, `BrowseStorefront.ts`, `CompleteCheckout.ts`, `PlaceTheOrder.ts`, `ProceedToCheckout.ts`, `ProvidePaymentDetails.ts`, `ProvideShippingDetails.ts`, `RemoveFromCart.ts`, `SelectShippingMethod.ts`, `UpdateCartQuantity.ts`
- Added `src/questions/CartItemCount.ts`, `CartSubtotal.ts`, `OrderConfirmation.ts`, `ValidationMessage.ts`
- Added `src/hooks/browser.hooks.ts` — Playwright browser launched and torn down per scenario via Cucumber `Before`/`After` hooks; resolves `Cast.where` synchronous constraint
- Added `src/api/MagentoApiClient.ts` — Magento REST V1 client stub for product verification; Background steps use UI fallback pending live target
- Added `src/step-definitions/background.steps.ts`, `checkout.steps.ts`, `cart.steps.ts`, `validation.steps.ts`

### Changed

- Changed `src/serenity.config.ts` — moved actor setup to `browser.hooks.ts`; crew now uses `createSerenityBDDReporter()` factory and `ArtifactArchiver`; exports `BASE_URL`
- Changed `cucumber.js` — added `src/hooks/**/*.ts` to `require` array; removed `formatOptions.serenityConfig` (redundant with require)

---

## [0.2.0] — 2026-06-02

Serenity/JS project initialisation and line-ending normalisation.

### Added

- Added `package.json` with `@serenity-js/*` v3.43, `@cucumber/cucumber` v11, `@playwright/test` v1.60, `typescript` v5.9, `ts-node` v10 dependencies
- Added `tsconfig.json` — CommonJS, ES2020, strict mode
- Added `cucumber.js` — default profile wiring `features/` and `src/step-definitions/`; `@deferred` excluded
- Added `src/serenity.config.ts` — initial crew and actor configuration
- Added `.gitattributes` — enforces LF line endings across all text files

---

## [0.1.0] — 2026-06-01

Repository scaffold and Gherkin specifications — SDD evidence baseline.

### Added

- Added `features/guest-checkout.feature` — happy path, cart total, quantity outline (3 scenarios)
- Added `features/cart-management.feature` — add, add multiple, update quantity, remove (4 scenarios)
- Added `features/checkout-validation.feature` — missing fields, invalid email (2 scenarios)
- Added `features/payment-failure.feature` — declined card (`@deferred`, 1 scenario)
- Added `features/_manifest.md` — feature file index
- Added `docs/adr/0001-use-screenplay-over-page-objects.md`
- Added `docs/adr/0002-use-serenity-js.md`
- Added `docs/adr/0003-api-driven-test-data-setup.md`
- Added `docs/adr/0004-playwright-over-cypress.md`
- Added `docs/adr/README.md` — ADR index
- Added `docs/gherkin-style-guide.md`
- Added `docs/reports/.gitkeep`
- Added `src/README.md` and Screenplay layer folder scaffolding
- Added `.github/workflows/ci.yml` — CI skeleton (pending live target decision)
- Added `docker-compose.yml` — Docker skeleton (pending live target decision)
- Added `.gitignore` — Node, Playwright, and Serenity ignores
- Added `README.md` — project rationale, methodology, tooling, and layout

<!--
  CHANGELOG RULES:
  - Entries MUST be written in the past tense, imperative voice: "Added X" not "Adds X"
  - NEVER edit or delete past entries
  - Breaking changes MUST be flagged with **BREAKING:** at the start of the entry
-->
