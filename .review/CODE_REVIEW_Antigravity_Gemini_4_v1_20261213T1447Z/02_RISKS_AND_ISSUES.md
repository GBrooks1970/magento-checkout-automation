# Risks and Issues

[<- Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T1447Z.md) | [Next: Project Review ->](03_PROJECT_REVIEWS/PROJECT_001_magento-checkout-automation.md)

**Reviewer:** AI assistant (Antigravity Gemini 4)
**Date:** 2026-12-13T14:47Z
**Reviewed Commit:** `main` @ `fa88bb1`

Risks are ordered strictly from highest to lowest severity. Each finding states whether it is **net-new**, **extends** an existing candidate in [docs/backlog.md](docs/backlog.md) v19, or **confirms** a recorded backlog candidate, and explicitly calls out any contradiction with `docs/backlog.md`.

---

## Risk 1 (HIGH): CI fast-check job omits TypeScript compilation and dry-run discovery, while verdict guards lack negative controls and fail-closed precision

### Risk Description / Explanation

Several verification gates that decide whether a pull request or `main` commit is safe have structural blind spots or zero negative-control test coverage:

1. **Net-new (contradicts `docs/qa-strategy.md`):** The fast `audit` job in CI runs `npm run test:unit` and `npm run audit:ci`, but never runs `npx tsc --noEmit` or Cucumber dry-runs (`npm run verify`). Because `test/unit/_all.ts` imports only the six pure config/helper modules, type errors anywhere in `src/tasks/`, `src/interactions/`, `src/questions/`, `src/step-definitions/`, `src/hooks/browser.hooks.ts`, or `src/api/MagentoApiClient.ts` are not checked in CI whenever Docker preflight skips the `test` job (for example on a fork before baking), and `tsc --noEmit` is never explicitly invoked even when `test` runs (relying indirectly on `ts-node` during runtime execution).
2. **Net-new:** The loopback-binding guard in CI checks only that `host_ip: 127.0.0.1` appears somewhere in the rendered Compose configuration, rather than checking that *every* published port binds to loopback. Adding a second published port on `0.0.0.0` (e.g. MariaDB `3306:3306` or OpenSearch `9200:9200`) still passes the grep.
3. **Net-new:** The `deploy-pages` job triggers whenever `github.ref == 'refs/heads/main' && needs.preflight.outputs.images-available == 'true' && always()`, even if Chromium's `serenity-guard` step failed and skipped `Upload Pages artifact` (line 486). In that failure mode, `deploy-pages` attempts to deploy a non-existent artefact instead of cleanly skipping.
4. **Confirms / extends backlog candidates `MAG-MAINT-07` (MEDIUM), `MAG-MAINT-08` (LOW), `MAG-MAINT-06` (LOW), and `MAG-MAINT-03` (LOW):** The inline bash preflight image check, Serenity JSON count guard, and loopback assertion have never been exercised against failing/malformed inputs in automated tests; `scripts/audit-ci.mjs` exits `0` (fail-open) after three retries when `npm audit --json` produces unusable output and has zero unit tests; and `npm run verify` runs `cucumber-js --dry-run` without asserting the expected scenario counts (12 default / 7 smoke).

### Evidence Outline

- [.github/workflows/ci.yml](.github/workflows/ci.yml) (lines 193-214) - `audit` job executes `npm run test:unit` and `npm run audit:ci`, omitting `npx tsc --noEmit` and Cucumber dry-runs, contradicting [docs/qa-strategy.md](docs/qa-strategy.md) (lines 38-45) which lists `npx tsc --noEmit` as Gate 1 enforced by `ci.yml`.
- [.github/workflows/ci.yml](.github/workflows/ci.yml) (lines 149-158) - loopback assertion uses a single positive grep:

```bash
# .github/workflows/ci.yml (lines 150-158)
config=$(docker compose -f docker-compose.yml -f docker-compose.ci.yml config)
if echo "$config" | grep -qE 'host_ip:[[:space:]]*127\.0\.0\.1'; then
  echo "Storefront port is bound to loopback (host_ip: 127.0.0.1)."
else
  ...
  exit 1
fi
```

- [.github/workflows/ci.yml](.github/workflows/ci.yml) (lines 108-142, 433-465) - inline preflight GHCR image check and Serenity JSON guard (`SERENITY_EXPECTED_SCENARIOS: 10`), tracked as unauthorised candidate `MAG-MAINT-07` in [docs/backlog.md](docs/backlog.md) (lines 171-185).
- [.github/workflows/ci.yml](.github/workflows/ci.yml) (lines 486-493, 504-512) - `Upload Pages artifact` gates on `steps.serenity-guard.outcome == 'success'`, whereas `deploy-pages` checks only `github.ref == 'refs/heads/main' && needs.preflight.outputs.images-available == 'true' && always()`.
- [scripts/audit-ci.mjs](scripts/audit-ci.mjs) (lines 48-88) - exits `0` after 3 retries on unusable `npm audit --json` output (`MAG-MAINT-06` in [docs/backlog.md](docs/backlog.md) lines 152-169); not imported or tested by [test/unit/_all.ts](test/unit/_all.ts) (lines 11-16).
- [package.json](package.json) (line 14) - `verify` runs dry-runs without asserting counts (`MAG-MAINT-03` in [docs/backlog.md](docs/backlog.md) lines 112-130).

### Impact Analysis

- A broken TypeScript edit in `src/` or a misconfigured tag expression can pass the `audit` job unnoticed whenever Docker preflight skips `test`, and a dropped scenario passes local `npm run verify` silently.
- A mistakenly published database, OpenSearch, or RabbitMQ port on `0.0.0.0` bypasses the loopback security guard.
- An npm advisory-endpoint outage silently turns the security gate green without reading advisories, and an upstream `BeforeAll` crash on `main` triggers a spurious `deploy-pages` failure after `serenity-guard` has already blocked artefact upload.

### Refactor Recommendation and Strategy

1. Run `npm run verify` (or explicit `npx tsc --noEmit` + dry-runs alongside `test:unit` and `audit:ci`) in the fast `audit` CI job so static typechecking and step-binding discovery always gate every PR regardless of Docker preflight.
2. Extract the preflight image check, loopback check, and Serenity JSON count guard into small, dependency-free Node scripts under `scripts/` (per `MAG-MAINT-07`/`MAG-MAINT-08`), updating the loopback check to inspect *all* `published` port entries and reject any without `host_ip: 127.0.0.1`, and add `node:test` negative controls for missing/empty/short/malformed inputs.
3. Export a `report-ready` output from the Chromium `test` job (reflecting `steps.serenity-guard.outcome == 'success'`) and gate `deploy-pages` on it.
4. Obtain owner decision on `MAG-MAINT-06` (keep documented fail-open vs fail-closed on retries) and add `node:test` coverage for [scripts/audit-ci.mjs](scripts/audit-ci.mjs) (empty output, malformed JSON, 1 high advisory, clean report), plus dry-run count assertions (`MAG-MAINT-03`).

---

## Risk 2 (MEDIUM): Checkout and cart task synchronisation races, hardcoded single-item removal assumption, and unresolved WebKit cart-removal failures

### Risk Description / Explanation

Three task/interaction timing issues affect suite stability, cross-engine portability, and task reusability:

1. **Pre-reload visibility race in `UpdateCartQuantity` (net-new):** After clicking `Update Cart` (which triggers a full-page form submission and reload), [src/tasks/UpdateCartQuantity.ts](src/tasks/UpdateCartQuantity.ts) waits for `CartPage.subtotal` to be visible. Because `CartPage.subtotal` is *already* visible on the pre-reload cart page, `Wait.upTo(...).until(CartPage.subtotal, isVisible())` can return immediately before the browser begins reloading, allowing the next step's `Navigate.to(CartPage.url())` to race the in-flight POST/reload (`net::ERR_ABORTED`).
2. **Hardcoded single-item assumption and Playwright leakage in `RemoveFromCart` (net-new; intersects parked WebKit issue in `docs/backlog.md`):** [src/tasks/RemoveFromCart.ts](src/tasks/RemoveFromCart.ts) unconditionally waits for `CartPage.emptyCartMessage` after clicking Delete, coupling a generic "remove product" task to the assumption that only one item was in the cart. This exact wait also timed out after 45 s on WebKit in both November (`42717430993`) and December (`48335539543`) `main` runs ([docs/backlog.md](docs/backlog.md) lines 198-204). In addition, `WaitForCartPostHandler` accesses `PlaywrightPage.current().nativePage()` directly inside `src/tasks/` using a string-evaluated `waitForFunction`.
3. **Unconditional WebKit double-reload and undocumented local WebKit hostname setup (net-new):** In [src/interactions/StabiliseCheckoutRoute.ts](src/interactions/StabiliseCheckoutRoute.ts), when WebKit enters route recovery (line 36) it calls `page.goto(CheckoutPage.url())` and immediately falls through to lines 40-51 where `needsBootstrapReload('webkit')` triggers a *second* consecutive `page.goto(CheckoutPage.url())`. Furthermore, `needsBootstrapReload('webkit')` is unconditionally `true` in [src/config/route-recovery.ts](src/config/route-recovery.ts) (line 27), making WebKit structurally unable to earn a 0-recovery eligible run until that code is changed, while the `magento.test` loopback hostname workaround required for WebKit sessions exists only in [.github/workflows/ci.yml](.github/workflows/ci.yml) (lines 298-309) and is absent from local runbooks.
4. **Redundant shipping-step Next click (net-new, minor):** [src/tasks/ProvideShippingDetails.ts](src/tasks/ProvideShippingDetails.ts) (line 50) clicks `CheckoutPage.shippingNextButton` (`button.action.continue.primary`) before [src/tasks/SelectShippingMethod.ts](src/tasks/SelectShippingMethod.ts) (lines 11-13) selects `flatRateOption` and clicks `CheckoutPage.shippingMethodNextButton` (`.action.primary[data-role="opc-continue"]`), which on Magento 2 Luma is the same shipping-step Next button.

### Evidence Outline

- [src/tasks/UpdateCartQuantity.ts](src/tasks/UpdateCartQuantity.ts) (lines 13-20):

```typescript
// src/tasks/UpdateCartQuantity.ts (lines 13-19)
Click.on(CartPage.updateCartButton),
// "Update Cart" submits a form that fully reloads the cart page.
// Wait for that reload to settle (subtotal row re-rendered) before
// the task returns ...
Wait.upTo(waitFor.asynchronousUpdate).until(CartPage.subtotal, isVisible()),
```

- [src/tasks/RemoveFromCart.ts](src/tasks/RemoveFromCart.ts) (lines 8-31) - embeds `PlaywrightPage` inside `src/tasks/` and waits on `CartPage.emptyCartMessage` (line 30).
- [src/interactions/StabiliseCheckoutRoute.ts](src/interactions/StabiliseCheckoutRoute.ts) (lines 32-51) & [src/config/route-recovery.ts](src/config/route-recovery.ts) (lines 26-28) - double `page.goto` on WebKit route recovery; unconditional `needsBootstrapReload('webkit')`.
- [.github/workflows/ci.yml](.github/workflows/ci.yml) (lines 298-309) - configures `/etc/hosts` and Magento base URL / `cookie_domain` for `magento.test`; neither [README.md](README.md) nor [docs/docker-magento-setup.md](docs/docker-magento-setup.md) documents this for local `BROWSER=webkit` runs.
- [docs/backlog.md](docs/backlog.md) (lines 196-205) - records unresolved WebKit 45 s timeout waiting for `emptyCartMessage` after clicking Delete in November and December runs.

### Impact Analysis

- `UpdateCartQuantity` relies on downstream polling (`CartTotalQuantity` in `cart.steps.ts`) to mask a stale pre-reload DOM match, creating latent flakiness under slower CPU/network timing.
- Any future scenario removing one of two items from a cart will immediately fail inside `RemoveFromCart.product(...)`.
- Local engineers running `BROWSER=webkit npm test` against `http://localhost:8080` per [README.md](README.md) will hit the `Domain=localhost` cookie drop that Phase 4 already solved in CI.

### Refactor Recommendation and Strategy

1. In `UpdateCartQuantity`, wait for the form submission navigation/response to complete (e.g. Playwright `waitForResponse` on `/checkout/cart/updatePost` or `waitForNavigation` wrapped in a dedicated Interaction in `src/interactions/`) or wait for the target row's input value and subtotal to reflect the update after reload.
2. In `RemoveFromCart`, move `WaitForCartPostHandler` into `src/interactions/` (using a typed function rather than a string expression) and wait for `CartPage.deleteButtonFor(productName)` to be `not(isPresent())` instead of `CartPage.emptyCartMessage`, leaving empty-cart verification to the `Then my cart should be empty` step.
3. In `StabiliseCheckoutRoute`, avoid firing a second immediate reload after route recovery unless the Knockout bootstrap is observed to stall (checking `#customer-email` presence/visibility before reloading), and document the local `magento.test` setup (noting `MAGENTO_ADMIN_USERNAME`/`PASSWORD` requirement due to `isLocalhostTarget`) in [docs/docker-magento-setup.md](docs/docker-magento-setup.md).

---

## Risk 3 (MEDIUM): Weakened UI assertion oracles in validation, order confirmation, payment decline, and subtotal checks

### Risk Description / Explanation

Four `Then` step assertions can pass on incomplete or subtly wrong application states:

1. **Frame-0 pass hazard on negative validation (`validation.steps.ts`):** `Then('I should not be able to advance to payment')` waits for `.loading-mask` to be `not(isVisible())`, then asserts `.checkout-payment-method` is `not(isVisible())`. As the code comment admits (line 30), if no loading mask appears (as happens with synchronous client-side form rejection, or before an async loader renders), the wait succeeds instantaneously on frame 0 while `paymentSection` is still `display:none` by default. For `Reject checkout with missing shipping details` (which has no second `Then` step), the scenario contains no positive proof that validation actually rejected the submission.
2. **Visibility-only order number assertion (`checkout.steps.ts`):** `Then('the confirmation should include an order number')` asserts only that `CheckoutPage.orderNumber` (`.checkout-success p span`) `isVisible()`. An empty `<span></span>` or placeholder string would satisfy the assertion.
3. **Visibility-only cart-intact assertion (`checkout.steps.ts`):** `Then('I should remain on the checkout page with my cart intact')` checks only that `CheckoutPage.paymentSection` and `CheckoutPage.orderSummaryBlock` are visible. It verifies neither the current route (`/checkout`) nor that the cart still contains the expected item/quantity/subtotal.
4. **Unbounded substring money matching (`cart.steps.ts`, `checkout.steps.ts`):** `Ensure.that(CartSubtotal(), includes(expectedSubtotal))` and `Wait.upTo(...).until(OrderSummary.subtotal(), includes(expectedSubtotal))` accept false positives such as `"$145.00"` or `"$45.009"` when expecting `"45.00"`.

### Evidence Outline

- [src/step-definitions/validation.steps.ts](src/step-definitions/validation.steps.ts) (lines 21-37):

```typescript
// src/step-definitions/validation.steps.ts (lines 33-36)
await actorCalled('User').attemptsTo(
    Wait.upTo(waitFor.responsiveUi).until(CheckoutPage.checkoutLoader, not(isVisible())),
    Ensure.that(CheckoutPage.paymentSection, not(isVisible())),
);
```

- [src/step-definitions/checkout.steps.ts](src/step-definitions/checkout.steps.ts) (lines 64-68, 107-115) - visibility-only assertions for `CheckoutPage.orderNumber` and `CheckoutPage.orderSummaryBlock`.
- [src/step-definitions/cart.steps.ts](src/step-definitions/cart.steps.ts) (line 74) & [src/step-definitions/checkout.steps.ts](src/step-definitions/checkout.steps.ts) (line 76) - bare `includes(expectedSubtotal)`.

### Impact Analysis

- Weakened oracles undermine the portfolio's central claim of rigorous, defect-catching automation: a broken order-number renderer, a cart cleared on payment decline (leaving an empty `.opc-block-summary`), a 10x price error (`$145.00` vs `45.00`), or a slow async advance after missing shipping details could produce false-green runs.

### Refactor Recommendation and Strategy

1. Strengthen `the confirmation should include an order number` with a `Text.of(CheckoutPage.orderNumber)` check matching `/^\d+$/` (non-empty numeric Magento increment ID).
2. Strengthen `I should remain on the checkout page with my cart intact` to check `Page.current().url().pathname` includes `/checkout` and assert the summary item count or `OrderSummary.subtotal()` (with an explicit wait past the KO re-render) or a server-side cart check.
3. Replace bare `includes(expectedSubtotal)` with a currency-agnostic regex matcher such as `matches(new RegExp(`(^|[^\\d.])${escapeRegex(expectedSubtotal)}([^\\d]|$)`))` (unit-tested in `test/unit/`).
4. For `Reject checkout with missing shipping details`, investigate whether Magento renders `.field-error` / `div.mage-error` spans on required shipping inputs (e.g. `firstname`, `lastname`, `street[0]`) or whether clicking Next keeps `#shipping` active after a settled DOM state, and assert at least one concrete rejection indicator alongside non-advancement.

---

## Risk 4 (MEDIUM): Unvalidated API and fixture responses, raw `fetch` without timeouts, and Screenplay layer leakage in cart seeding

### Risk Description / Explanation

The API setup layer exhibits four structural gaps relative to ADR-0003, ADR-0006, and [src/README.md](src/README.md):

1. **Confirms backlog candidate `MAG-MAINT-04` (LOW):** [src/api/MagentoApiClient.ts](src/api/MagentoApiClient.ts) performs unchecked compile-time casts on three REST JSON payloads: admin token (`as string`, line 99), product search (`as ProductSearchResult`, line 130), and guest cart masked ID (`as string`, line 148).
2. **Net-new - raw Node `fetch()` without timeouts, bypassing `CallAnApi`:** Four of the five methods in `MagentoApiClient` (`authenticate`, `skuForProduct`, `createGuestCart`, `addItemToGuestCart`) use bare Node `fetch()` with no `AbortSignal.timeout(...)`, bypassing Serenity's `CallAnApi` ability completely. Only `verifyProductIsAvailable` uses `Send.a(GetRequest.to(...))`, and even there it passes an absolute URL `${MagentoApi.restBaseUrl()}/products...` (ignoring `CallAnApi.at(BASE_URL)`). Furthermore, `restBaseUrl()` concatenates `${BASE_URL}/rest/V1` without stripping a trailing slash on `BASE_URL`, producing `//rest/V1` if a caller supplies `BASE_URL=http://localhost:8080/`.
3. **Net-new - Screenplay layer leakage in `background.steps.ts`:** `Given('I have {string} in my cart with quantity {int}')` invokes `skuForProduct`, `createGuestCart`, and `addItemToGuestCart` directly inside the step definition rather than inside a Serenity Task/Ability. Those API setup calls therefore never appear in Serenity living documentation reports, contradicting [src/README.md](src/README.md) (lines 40-41).
4. **Net-new - unchecked `Portfolio_CartSeed` adoption response:** [app/code/Portfolio/CartSeed/Controller/Cart/Adopt.php](app/code/Portfolio/CartSeed/Controller/Cart/Adopt.php) returns JSON `{"ok": true, "quote_id": ..., "items_qty": ...}` on success and HTTP `400`/`404` on error or disabled flag (`cartseed/general/active = 0`). [src/tasks/AdoptSeededCart.ts](src/tasks/AdoptSeededCart.ts) simply executes `Navigate.to(adoptUrl)` followed by `Navigate.to(BASE_URL)` without checking HTTP status or `"ok": true`. A disabled fixture flag or invalid quote ID is silently swallowed until a later UI step fails on an empty cart.

### Evidence Outline

- [src/api/MagentoApiClient.ts](src/api/MagentoApiClient.ts) (lines 47, 82, 99, 120, 130, 143, 148, 155, 178-195) - raw `fetch()` calls, unchecked `as` casts, no `AbortSignal.timeout`, no trailing-slash normalisation on `BASE_URL`.
- [src/step-definitions/background.steps.ts](src/step-definitions/background.steps.ts) (lines 30-38):

```typescript
// src/step-definitions/background.steps.ts (lines 30-38)
Given('I have {string} in my cart with quantity {int}', async (productName: string, quantity: number) => {
    const sku = await MagentoApi.skuForProduct(productName);
    const maskedCartId = await MagentoApi.createGuestCart();
    await MagentoApi.addItemToGuestCart(maskedCartId, sku, quantity);

    await actorCalled('User').attemptsTo(
        AdoptSeededCart.withId(maskedCartId),
    );
});
```

- [src/tasks/AdoptSeededCart.ts](src/tasks/AdoptSeededCart.ts) (lines 17-23) vs [app/code/Portfolio/CartSeed/Controller/Cart/Adopt.php](app/code/Portfolio/CartSeed/Controller/Cart/Adopt.php) (lines 71-99).
- [docs/backlog.md](docs/backlog.md) (lines 132-150) - `MAG-MAINT-04` tracks the three unchecked casts as an unauthorised LOW candidate.

### Impact Analysis

- A stalled HTTP call in `MagentoApiClient` can hang until the Cucumber step ceiling (90-180 s) instead of failing fast on a bounded network timeout.
- Running against a store where `cartseed/general/active` is off produces confusing downstream UI failures instead of an immediate fixture-configuration error.
- Serenity living documentation hides the REST cart-seeding narrative that ADR-0006 specifically highlights as a portfolio differentiator.

### Refactor Recommendation and Strategy

1. Normalise `BASE_URL` once in `src/serenity.config.ts` (stripping trailing slashes) and add explicit `AbortSignal.timeout(...)` plus hand-written runtime type guards for token, product search, and masked cart ID responses (satisfying `MAG-MAINT-04` with zero new dependencies and unit tests in `test/unit/`).
2. Wrap cart seeding (`SeedGuestCart.with(productName, quantity)`) as a Serenity Task using `CallAnApi` (or an explicit Screenplay Interaction) so `background.steps.ts` stays single-line thin glue and Serenity reports narrate the API seeding steps.
3. In `AdoptSeededCart.withId(maskedCartId)`, assert that the browser response body parses to `{ ok: true }` (or check response text contains `"ok":true`) before navigating to `BASE_URL`, failing fast with a clear message if `Portfolio_CartSeed` returned 404/400.

---

## Risk 5 (MEDIUM): Unpinned Node runtime in CI, floating sidecar container tags, and growing toolchain/override debt

### Risk Description / Explanation

While the repository takes supply-chain security seriously (SHA-pinned Actions, digest-pinned GHCR store images, `npm audit` = 0), three reproducibility boundaries remain unpinned or accumulating debt:

1. **Unbounded Node version in CI (net-new):** [.github/workflows/ci.yml](.github/workflows/ci.yml) (lines 204, 261) passes `node-version-file: 'package.json'` to `actions/setup-node`, reading `"engines": { "node": ">=20" }` from [package.json](package.json) (line 7). Because `>=20` has no upper bound, CI silently floats to whatever latest Node major GitHub resolves (already Node 24 in December 2026), even though [README.md](README.md) (line 128) calls it CI's "pin", [docs/backlog.md](docs/backlog.md) (line 316) and [CHANGELOG.md](CHANGELOG.md) (line 35) describe a "Node 20 CI contract", and `@types/node` remains on `^20.0.0`.
2. **Mutable tags on four of six CI runtime containers (net-new):** CODEX-09 enforced `:tag@sha256:` digest pinning for `phpfpm` and `db` in [docker-compose.ci.yml](docker-compose.ci.yml) (lines 56, 59), but the remaining four runtime containers in [docker-compose.yml](docker-compose.yml) (`app`, `redis`, `opensearch`, `rabbitmq`) and the base images in [Dockerfile.store-app](Dockerfile.store-app) and [Dockerfile.store-db](Dockerfile.store-db) use mutable tags (`markoshust/magento-nginx:1.28-0`, `valkey/valkey:8.1-alpine`, `markoshust/magento-opensearch:3-0`, `markoshust/magento-rabbitmq:4.2-0`, `mariadb:11.4`).
3. **Growing toolchain lag sustained by three overrides (observed empirically via `npm outdated`):** 13 direct devDependencies trail latest releases: `@serenity-js/*` (`3.43.2` vs `3.49.1`), `playwright` / `@playwright/test` (`1.60.0` vs `1.66.0` - which already broke on moving `ubuntu-latest` and forced pinning `ubuntu-24.04` in `ci.yml` line 223), `@cucumber/cucumber` (`12.9.0` vs `13.3.0`), `typescript` (`5.9.3` vs `7.0.2`), and `@types/node` (`20.19.41` vs `26.6.12`). Keeping `npm audit` at 0 requires three `overrides` in [package.json](package.json) (lines 33-38), including a cross-major override (`@cucumber/cucumber@12.9.0 -> glob: "14.0.9"` over Cucumber's declared `^13.0.0`), which has already triggered two emergency maintenance cycles (`MAG-MAINT-02` and `MAG-MAINT-05`).

### Evidence Outline

- [package.json](package.json) (lines 6-8, 17-39) - `engines.node: ">=20"`, exact pins on 1.60.0 / 3.43.2 / 12.9.0, and three `overrides`.
- [.github/workflows/ci.yml](.github/workflows/ci.yml) (lines 201-205, 223, 258-262) - `node-version-file: 'package.json'` and `runs-on: ubuntu-24.04`.
- [docker-compose.yml](docker-compose.yml) (lines 27, 60, 79, 99, 108, 127), [Dockerfile.store-app](Dockerfile.store-app) (line 23), [Dockerfile.store-db](Dockerfile.store-db) (line 18) - mutable tags without `@sha256:` digests.
- Live `npm outdated` output on `main` @ `fa88bb1` (recorded in [Annex: Metrics](ANNEX/METRICS.md#outdated-direct-dependencies-npm-outdated)).

### Impact Analysis

- An automatic jump to a future Node major (e.g. Node 26) or an upstream mutable image update (`valkey:8.1-alpine`, `mariadb:11.4`) can break CI without any repository commit.
- Cross-major transitive overrides (`glob` 14 under Cucumber 12's `^13.0.0`) carry ongoing compatibility and recurring advisory maintenance risk.

### Refactor Recommendation and Strategy

1. Pin CI to an explicit Node LTS major (e.g. `.nvmrc` set to `22` or `24` referenced by `node-version-file: '.nvmrc'`, while keeping `engines.node: ">=20"` as the consumer floor) and align `@types/node` and docs accordingly.
2. Extend digest pinning (`:tag@sha256:<digest>`) to the four sidecar images in [docker-compose.yml](docker-compose.yml) and base images in `Dockerfile.store-*` so all six runtime containers have immutable provenance.
3. Plan a coordinated quarterly toolchain upgrade (Serenity/JS 3.49+, Playwright 1.66+, and Node 22/24) when next reopening active work, eliminating the `axios` override and `ubuntu-24.04` pin workaround.

---

## Risk 6 (MEDIUM): Documentation drift and direct contradictions against `docs/backlog.md` v19 and live code

### Risk Description / Explanation

Because [docs/backlog.md](docs/backlog.md) (v19, 2026-12-13) has been updated through December maintenance and P-15 verdict-script surveys while peripheral guides and the README were only partially touched, several documents now directly contradict `docs/backlog.md` or the live codebase:

1. **Direct contradiction (`README.md` vs `docs/backlog.md` v19):** [README.md](README.md) (lines 17-18) states `"MAG-MAINT-03 and MAG-MAINT-04 remain candidates"`, omitting three newer candidates recorded in [docs/backlog.md](docs/backlog.md) v19 (lines 8-12, 35, 1083): `MAG-MAINT-07` (MEDIUM), `MAG-MAINT-06` (LOW), and `MAG-MAINT-08` (LOW). Likewise, [README.md](README.md) (lines 236-240) reports only the 9 December repair run (`48332402863`, WebKit 9/12) and omits the subsequent 9 December workflow-merge `main` run (`48335539543`, WebKit 11/12) recorded in [docs/backlog.md](docs/backlog.md) (lines 59, 198-202, 1094).
2. **Direct contradiction (`docs/qa-strategy.md` vs `cucumber.js`, `README.md`, and `docs/backlog.md`):** [docs/qa-strategy.md](docs/qa-strategy.md) (lines 156-157) tells developers to run a single feature with `npx cucumber-js --profile default features/guest-checkout.feature`, directly contradicting [cucumber.js](cucumber.js) (lines 38-39), [README.md](README.md) (lines 161-163), and [docs/backlog.md](docs/backlog.md) (line 450), which warn that CLI path arguments do *not* override `default`'s `paths` glob.
3. **Factually wrong Screenplay API documentation (`docs/screenplay-guide.md`, `docs/architecture.md`):** Both [docs/screenplay-guide.md](docs/screenplay-guide.md) (line 152) and [docs/architecture.md](docs/architecture.md) (line 97) claim `CartItemCount()` returns "Distinct line-item count from the server-rendered cart rows", when [src/questions/CartItemCount.ts](src/questions/CartItemCount.ts) actually reads `span.counter-number` (the cached header counter, used only as a soft signal). [docs/screenplay-guide.md](docs/screenplay-guide.md) (line 153) also claims `CartTotalQuantity()` returns a string (`"3"`) asserted with `equals(String(n))`, when [src/questions/CartTotalQuantity.ts](src/questions/CartTotalQuantity.ts) returns `Numeric.sum(...)` (a `number`) asserted with `equals(expectedCount)`.
4. **Additional stale/inaccurate docs:**
   - [README.md](README.md) (lines 105-124, 179-188, 223-231): layout diagram cites non-existent names (`ProceedThroughCheckout`, `TheOrderConfirmation`, `TheCartTotal`), lists empty `src/actors/`, omits `src/config/`, `src/hooks/`, `app/code/Portfolio/`, `scripts/`, `test/unit/`, `docker-compose.ci.yml`; env table omits `TRACE`; ADR list omits ADR-0007; line 183 claims bad `BROWSER` fails at `BeforeAll` (actually module import time in `wait-durations.ts` line 63).
   - [docs/qa-strategy.md](docs/qa-strategy.md) (lines 4, 24, 38-45, 119-126, 179-194, 205-214): stale `Last Updated: 2026-06-10`; omits `@usesDeclineModule` tag; omits `test:unit`/`audit:ci`/`verify` from gates; CI recipe still shows bare image tags and `localhost:8080` instead of `magento.test:8080`; promotion tracker still dated `2026-08-03`; Section 7 claims "Nothing is currently open".
   - [docs/screenplay-guide.md](docs/screenplay-guide.md) (lines 172, 209-238): still shows `Duration.ofSeconds(15)`, claims `productSlugs` is in `StorefrontPage.ts`, and gives wrong selector `button[data-role="opc-continue"]` (actual: `.action.primary[data-role="opc-continue"]`).
   - [docs/architecture.md](docs/architecture.md) (lines 49, 81, 115-123, 150): omits `audit:ci` from `verify`, omits `docs/implementation-plans/`, `docs/walkthroughs/`, `docs/dependency-audit-policy.md`.
   - [CHANGELOG.md](CHANGELOG.md) (lines 10-37): stops at 2026-07-20 (missing five months of August, November, and December changes).
   - [docs/planning/README.md](docs/planning/README.md) (lines 56-57) & [docs/planning/proposals/README.md](docs/planning/proposals/README.md) (lines 23-24): still list delivered proposals `0002` (#13) and `0003` (#14) as `Accepted (sketch)`.
   - [docs/dependency-audit-policy.md](docs/dependency-audit-policy.md) (line 83): copy-paste typo `"the Cypress/Serenity pins are untouched"` (this suite uses Playwright).
   - [src/README.md](src/README.md) (lines 22-35): stale legacy names and omitted folders.
   - [app/code/Portfolio/DeclinePayment/view/frontend/web/js/view/payment/method-renderer/declinepayment-method.js](app/code/Portfolio/DeclinePayment/view/frontend/web/js/view/payment/method-renderer/declinepayment-method.js) (lines 7-8): states placing the order "hits our gateway command", contradicting `DeclineOrder.php` / `DeclineCommand.php`.
   - *Cross-repo note (outside this repository):* `portfolio-prompts/registry.yml` still cites Backlog v15 (2026-11-11) and handover v25, predating December's `MAG-MAINT-05..08` updates.

### Evidence Outline

Full file-by-file reconciliation table with line numbers is recorded in [Annex: Metrics - Documentation Alignment Matrix](ANNEX/METRICS.md#documentation-alignment-matrix-against-docsbacklogmd-v19).

### Impact Analysis

- A hiring manager or engineer reading `README.md` or `docs/qa-strategy.md` encounters contradictions with `docs/backlog.md` and runnable commands that fail to behave as documented, undermining the portfolio's "senior attention to detail" signal.

### Refactor Recommendation and Strategy

1. Perform a single bounded documentation-reconciliation PR aligning [README.md](README.md), [docs/qa-strategy.md](docs/qa-strategy.md), [docs/screenplay-guide.md](docs/screenplay-guide.md), [docs/architecture.md](docs/architecture.md), [src/README.md](src/README.md), [CHANGELOG.md](CHANGELOG.md), [docs/planning/README.md](docs/planning/README.md), [docs/planning/proposals/README.md](docs/planning/proposals/README.md), and [docs/dependency-audit-policy.md](docs/dependency-audit-policy.md) against [docs/backlog.md](docs/backlog.md) v19 and live source files.
2. Avoid duplicating mutable status counts across multiple guides: keep `docs/backlog.md` as the sole candidate/status ledger and have `README.md` and `docs/qa-strategy.md` link to it rather than restating counts.

---

## Risk 7 (MEDIUM): Local `docs/reports/` artefact accumulation and dry-run JSON pollution

### Risk Description / Explanation

[src/serenity.config.ts](src/serenity.config.ts) (line 22) unconditionally registers `ArtifactArchiver.storingArtifactsAt('./docs/reports')`, which runs even during `cucumber-js --dry-run` invocations inside `npm run verify`. Neither `npm test`, `npm run test:smoke`, `npm run verify`, nor `npm run test:report` cleans prior Serenity JSON/PNG artefacts before writing or rendering. As a result, every local verification or E2E run appends more JSON and PNG files into `docs/reports/`.

### Evidence Outline

- [src/serenity.config.ts](src/serenity.config.ts) (lines 20-27) - `ArtifactArchiver.storingArtifactsAt('./docs/reports')` is always active.
- [package.json](package.json) (lines 10-14) - `test`, `test:smoke`, `test:report`, and `verify` contain no pre-run cleanup step.
- Empirical measurement of `docs/reports/` in the reviewed local checkout (gitignored, untouched by this review): **1,712 files total (1,030 JSON files and 681 PNG screenshots, 55.24 MB)**, mixing ~2.5 KB skipped dry-run JSONs with ~31-45 KB real-run JSONs.

### Impact Analysis

- Running `npm run test:report` locally after any `npm run verify` or repeated test runs produces a corrupted, massively inflated Serenity HTML report aggregating hundreds of stale and skipped dry-run records alongside real runs. (CI escapes this only because each Actions runner starts with an empty workspace.)
- Local disk usage grows silently (`55+ MB` already accumulated) because `SCREENSHOTS` defaults to `all` locally.

### Refactor Recommendation and Strategy

1. Add a small cross-platform Node clean helper (e.g. `scripts/clean-reports.mjs` that removes `docs/reports/*.json`, `docs/reports/*.png`, `docs/reports/traces/`, `docs/reports/videos/` while preserving `docs/reports/.gitkeep`) and wire it as `pretest` / `pretest:smoke` (or explicit `npm run clean:reports`).
2. For `npm run verify` dry-runs, either suppress `ArtifactArchiver` when running under a dry-run flag/env var (e.g. `SERENITY_ARCHIVE=false` for dry-runs) or direct dry-run output away from `docs/reports/` so verification never pollutes local reporting directories.

---

## Risk 8 (LOW): Browser hook cleanup fragility under `TRACE=on-failure`, launch ordering, and silent environment-variable fallbacks

### Risk Description / Explanation

1. **Missing `try/finally` in `After` trace teardown:** In [src/hooks/browser.hooks.ts](src/hooks/browser.hooks.ts) (lines 197-205), `await context.tracing.stop(...)` runs before `await context.close()` with no `try/finally`. If `tracing.stop()` throws (e.g. target crash or filesystem error), `context.close()` is skipped, leaking the Playwright context and leaving the recorded video unflushed.
2. **Browser launched before API authentication:** In [src/hooks/browser.hooks.ts](src/hooks/browser.hooks.ts) (lines 83-91), `BeforeAll` launches Playwright before calling `MagentoApi.authenticate()`. Authenticating first fails fast on credential/2FA/connectivity errors without spawning and tearing down a browser process.
3. **Contradictory comments and inconsistent env-var validation:** [src/hooks/browser.hooks.ts](src/hooks/browser.hooks.ts) (lines 73-74) states each scenario gets its own fresh browser context, directly contradicted by lines 104-108 (shared context reset when `TRACE` is off). [src/config/screenshots.ts](src/config/screenshots.ts) (lines 23-31) and [src/hooks/browser.hooks.ts](src/hooks/browser.hooks.ts) (line 57) silently ignore invalid `SCREENSHOTS` or `TRACE` values (e.g. `SCREENSHOTS=failure`, `TRACE=true`), whereas `BROWSER` fails fast at module import time ([src/config/wait-durations.ts](src/config/wait-durations.ts) line 63).

### Evidence Outline

- [src/hooks/browser.hooks.ts](src/hooks/browser.hooks.ts) (lines 57, 73-74, 83-97, 104-108, 197-215).
- [src/config/screenshots.ts](src/config/screenshots.ts) (lines 23-31) and [test/unit/screenshots.test.ts](test/unit/screenshots.test.ts) (lines 42-46) - note that the unit test explicitly locks in the current silent fallback for `SCREENSHOTS`.
- [src/config/wait-durations.ts](src/config/wait-durations.ts) (lines 50-63).

### Impact Analysis

- Low day-to-day operational impact while `TRACE` defaults to off, but a crashing browser under `TRACE=on-failure` leaks contexts/handles, and typos such as `TRACE=true` or `SCREENSHOTS=failure` silently produce zero failure artefacts during an incident investigation.

### Refactor Recommendation and Strategy

1. Wrap `context.tracing.stop(...)` in `try/finally` so `await context.close()` always executes.
2. Call `await MagentoApi.authenticate()` before `resolveBrowserType().launch(...)` in `BeforeAll`.
3. Correct the stale comment at lines 73-74 of [src/hooks/browser.hooks.ts](src/hooks/browser.hooks.ts), and emit a clear stderr warning (or fail fast, updating `screenshots.test.ts` accordingly) on unrecognised non-empty `SCREENSHOTS` or `TRACE` values.

---

## Risk 9 (LOW): Minor Screenplay hygiene, selector escaping, and stale inline comments

### Risk Description / Explanation

A small cluster of low-severity hygiene issues sits in `src/`:

1. Unused import `isPresent` in [src/step-definitions/checkout.steps.ts](src/step-definitions/checkout.steps.ts) (line 3).
2. Inline `Interaction` (`NoteCachedCartCounter`) and multi-step orchestration (`ensureCartCount`) defined inside [src/step-definitions/cart.steps.ts](src/step-definitions/cart.steps.ts) (lines 30-60) rather than `src/interactions/` and `src/tasks/`.
3. Unescaped `productName` string interpolation inside CSS attribute selectors in [src/interactions/CartPage.ts](src/interactions/CartPage.ts) (lines 34, 44: `a[title="${productName}"]`).
4. Stale inline comments: duplicated word `"Cucumber Cucumber's"` in [src/tasks/AddToCart.ts](src/tasks/AddToCart.ts) (lines 9-10); hardcoded `"20 s"` in [src/tasks/PlaceTheOrder.ts](src/tasks/PlaceTheOrder.ts) (line 9, actual `complexRender` is 30-60 s); and hardcoded `"15 s"` in [src/tasks/RemoveFromCart.ts](src/tasks/RemoveFromCart.ts) (line 29, actual `asynchronousUpdate` is 25-45 s).

### Evidence Outline

- [src/step-definitions/checkout.steps.ts](src/step-definitions/checkout.steps.ts) (line 3).
- [src/step-definitions/cart.steps.ts](src/step-definitions/cart.steps.ts) (lines 30-60).
- [src/interactions/CartPage.ts](src/interactions/CartPage.ts) (lines 32-35, 42-45).
- [src/tasks/AddToCart.ts](src/tasks/AddToCart.ts) (lines 9-10), [src/tasks/PlaceTheOrder.ts](src/tasks/PlaceTheOrder.ts) (line 9), [src/tasks/RemoveFromCart.ts](src/tasks/RemoveFromCart.ts) (line 29).

### Impact Analysis

- Purely maintainability and readability polish; no immediate test failure for the two current Luma products, though unescaped CSS interpolation would break if a future product name contains quotes (e.g. `15" Laptop Sleeve`).

### Refactor Recommendation and Strategy

1. Remove the unused `isPresent` import (and consider enabling `noUnusedLocals` / `noUnusedParameters` in [tsconfig.json](tsconfig.json) so `tsc --noEmit` catches dead code automatically).
2. Move `NoteCachedCartCounter` into `src/interactions/` and `ensureCartCount` into a `VerifyCartQuantity` task or question wrapper.
3. Escape double quotes/backslashes in `CartPage.quantityInputFor` and `CartPage.deleteButtonFor` (e.g. a small helper `escapeCssAttr`), and refresh the three stale inline comments.

---

[<- Previous: Executive Summary](01_EXECUTIVE_SUMMARY.md) | [Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T1447Z.md) | [Next: Project Review ->](03_PROJECT_REVIEWS/PROJECT_001_magento-checkout-automation.md)
