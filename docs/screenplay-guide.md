# Screenplay Guide — Magento Checkout Automation

**Version:** 4
**Last Updated:** 2026-12-26

This guide covers the Serenity/JS Screenplay implementation for this project.
For the rationale behind choosing Screenplay over Page Objects, see
[`docs/adr/0001-use-screenplay-over-page-objects.md`](adr/0001-use-screenplay-over-page-objects.md).
For the rationale behind using Serenity/JS rather than hand-rolling Screenplay, see
[`docs/adr/0002-use-serenity-js.md`](adr/0002-use-serenity-js.md).

---

## Actor Lifecycle

**Location:** `src/hooks/browser.hooks.ts`

The actor is created on the first call to `actorCalled('User')` within a scenario.
The browser is launched **once for the whole run** in a Cucumber `BeforeAll` hook, using the
engine selected by `BROWSER` (`resolveBrowserType()`, default Chromium). A `Before` hook resets
the shared browser state (cookies + local/session storage, for per-scenario cart isolation) and
calls `engage(Cast.where(...))`, equipping every actor with `BrowseTheWebWithPlaywright` and
`CallAnApi`. An `AfterAll` hook closes the browser at the end of the run.

```typescript
// src/hooks/browser.hooks.ts
let browser: Browser;

BeforeAll(async () => {
    await MagentoApi.authenticate();      // fail fast on API/2FA errors before launching browser
    browser = await resolveBrowserType().launch({ headless: ... }); // BROWSER: chromium|firefox|webkit
});

Before(async () => {
    // reset cookies + local/session storage on the reused context — a Magento
    // guest cart is keyed on the session cookie, so without this carts
    // accumulate across scenarios (backlog #10)
    engage(Cast.where(actor =>
        actor.whoCan(
            BrowseTheWebWithPlaywright.using(browser),
            CallAnApi.at(BASE_URL),
        )
    ));
});

AfterAll(async () => { await browser.close(); });
```

**Two `Before` context modes.** The block above is the **default** path (`TRACE` unset): all
scenarios share one reset context. When **`TRACE=on-failure`** is set, `Before` instead creates a
freshly-isolated `BrowserContext`+`Page` per scenario (`BrowseTheWebWithPlaywright.usingPage(...)`)
recording a Playwright trace and video; `After` retains them under `docs/reports/{traces,videos}/`
only when the scenario failed and deletes them on pass (see `src/config/artifact-retention.ts`). The
default path is byte-for-byte unchanged and unreached when `TRACE` is unset, so the isolation
contract (backlog #10) is untouched by default.

**Do NOT launch the browser per scenario.** An earlier version of these hooks launched in
`Before` and closed in `After`; only the first scenario in a run passed — every subsequent one
failed at its first navigation with "Target page, context or browser has been closed" (backlog
#8, `docs/implementation-logs/2026-06-02_live-smoke-test.md` §3.2). `src/hooks/browser.hooks.ts`
carries a do-not-revert warning.

**Why hooks, not `configure({ actors: ... })`:**
`Cast.where` accepts a synchronous function only. Playwright's `chromium.launch()` is async.
The launch therefore lives in `BeforeAll` (once per run) while engagement stays in `Before`
(per scenario); `configure()` in `serenity.config.ts` handles only the reporter crew.

**Critical constraints:**
- Do not construct actors manually — always use `actorCalled('User')`
- Do not call `actorCalled` outside a Cucumber step or hook
- The actor name `'User'` matches the first-person Gherkin voice used in all feature files

---

## Abilities

| Ability | Package | Location | Status |
|---|---|---|---|
| `BrowseTheWebWithPlaywright` | `@serenity-js/playwright` | Configured in `src/hooks/browser.hooks.ts` | Active |
| `CallAnApi` | `@serenity-js/rest` | Configured in `src/hooks/browser.hooks.ts`; client logic in `src/api/MagentoApiClient.ts` | Active — Background steps verify products via REST V1 (ADR-0003) |

**Registration pattern:**
```typescript
engage(Cast.where(actor =>
    actor.whoCan(
        BrowseTheWebWithPlaywright.using(browser),
        CallAnApi.at(BASE_URL),
    )
));
```

The Background step `Given a product "..." priced at "..." is available` calls
`MagentoApi.verifyProductIsAvailable(name, price)` against `/rest/V1/products` — no UI
navigation. The admin bearer token is resolved once per run in `BeforeAll`
(`MAGENTO_ADMIN_TOKEN` if set, otherwise minted from admin credentials — see
`docs/admin-api-token-guide.md`).

The cart-seeding Background step `Given I have "..." in my cart with quantity N` is also
API-driven (ADR-0006) and encapsulated inside `SeedGuestCart.with(productName, quantity)`:
it creates a guest cart and adds the item by SKU through the anonymous `/rest/V1/guest-carts`
endpoints (with `AbortSignal.timeout` and runtime payload guards in
`src/api/magento-response-guards.ts`), then binds the quote to the browser session via
`AdoptSeededCart.withId(maskedId)` and verifies `{ ok: true }` (`VerifyCartSeedAdoption`).
The `When I add ... to my cart` steps still drive the UI — there, adding to the cart is the
behaviour under test, not setup.

---

## Interactions (Page Elements & Custom Interactions)

Page elements and low-level Playwright interactions live in `src/interactions/`.
They are passed to framework Interactions (`Click`, `Enter`, `Wait`, `Select`) or invoked inside Tasks.

| File | Area | Key elements / responsibilities |
|---|---|---|
| `src/interactions/StorefrontPage.ts` | Product page | `addToCartButton`, `quantityInput`, `successMessage`; `urlFor(productName)` delegating to `src/config/product-slugs.ts` |
| `src/interactions/CartPage.ts` | Cart page | `subtotal`, `itemCounter`, `items`, `itemQuantity`, `proceedToCheckoutButton`, `emptyCartMessage`, CSS-escaped `quantityInputFor(name)` and `deleteButtonFor(name)` |
| `src/interactions/CheckoutPage.ts` | Checkout (all steps) | `shippingStep` (`#shipping`), shipping fields, `shippingNextButton`, `flatRateOption`, `shippingMethodNextButton`, `checkMoneyOrderLabel`, `declinePaymentLabel`, `placeOrderButton`, `paymentErrorMessage`, `confirmationContainer`, `orderNumber`, `orderSummarySubtotal`, `orderSummaryBlock`, `checkoutLoader` |
| `src/interactions/StabiliseCheckoutRoute.ts` | Checkout route | Engine-aware route check; probes `#customer-email` after exploratory route recovery before any WebKit bootstrap reload |
| `src/interactions/SubmitCartQuantityUpdate.ts` | Cart update sync | Clicks Update Cart and awaits BOTH the `/checkout/cart/updatePost` POST response and `domcontentloaded` reload |
| `src/interactions/WaitForCartPostHandler.ts` | Cart delete sync | Typed `waitForFunction` waiting for jQuery's `mage-dataPost` handler on `document` |
| `src/interactions/VerifyCartSeedAdoption.ts` | Cart seed fixture | Navigates to `/cartseed/cart/adopt` and verifies HTTP 200 `{ ok: true }` |
| `src/interactions/NoteCachedCartCounter.ts` | Observability | Logs cached Knockout header counter mismatches to stderr as a non-failing soft signal |

---

## Tasks

All Tasks compose activities with `Task.where(...)` (or subclass `Task` when passing runtime values such as a seeded cart ID).
The `#actor` token in descriptions is replaced at runtime with the actor's name.

| Task | Location | Description |
|---|---|---|
| `AddToCart.product(name)` | `src/tasks/AddToCart.ts` | Navigate to product page; click Add to Cart; wait for success message |
| `AddToCart.productWithQuantity(name, qty)` | `src/tasks/AddToCart.ts` | As above; clears qty field, enters new value before clicking |
| `BrowseStorefront.asGuest()` | `src/tasks/BrowseStorefront.ts` | Navigate to `BASE_URL` |
| `SeedGuestCart.with(name, qty)` | `src/tasks/SeedGuestCart.ts` | Create and populate a guest cart via Magento REST V1, then delegate to `AdoptSeededCart` |
| `AdoptSeededCart.withId(maskedId)` | `src/tasks/AdoptSeededCart.ts` | Bind the API-seeded guest cart via `VerifyCartSeedAdoption` (`{ ok: true }`), then return to `BASE_URL` (ADR-0006) |
| `ProceedToCheckout.fromCart()` | `src/tasks/ProceedToCheckout.ts` | Navigate to cart page; click Proceed; stabilise checkout route; wait for email field |
| `ProvideShippingDetails.valid()` | `src/tasks/ProvideShippingDetails.ts` | Fill shipping form with default test data; click Next |
| `ProvideShippingDetails.withEmail(email)` | `src/tasks/ProvideShippingDetails.ts` | As above with a specified email address |
| `ProvideShippingDetails.incomplete()` | `src/tasks/ProvideShippingDetails.ts` | Enter email only; click Next to trigger validation |
| `SelectShippingMethod.flatRate()` | `src/tasks/SelectShippingMethod.ts` | Wait for Flat Rate option; click it; click Next |
| `ProvidePaymentDetails.checkMoneyOrder()` | `src/tasks/ProvidePaymentDetails.ts` | Select Check / Money Order payment method |
| `ProvidePaymentDetails.declined()` | `src/tasks/ProvidePaymentDetails.ts` | Select the always-declining test method (`Portfolio_DeclinePayment`, ADR-0005) |
| `PlaceTheOrder.now()` | `src/tasks/PlaceTheOrder.ts` | Click Place Order; wait for confirmation container |
| `PlaceTheOrder.attemptExpectingDecline()` | `src/tasks/PlaceTheOrder.ts` | Click Place Order; wait for the decline error message, not the success page |
| `UpdateCartQuantity.of(name, qty)` | `src/tasks/UpdateCartQuantity.ts` | Navigate to cart; enter quantity; submit via `SubmitCartQuantityUpdate` (POST + reload); confirm subtotal visible and updated row value |
| `RemoveFromCart.product(name)` | `src/tasks/RemoveFromCart.ts` | Navigate to cart; wait for `mage-dataPost`; click delete button; wait for `deleteButtonFor(name)` `not(isPresent())` (reusable on multi-item carts) |
| `VerifyCartQuantity.is(expectedCount)` | `src/tasks/VerifyCartQuantity.ts` | Log cached header counter soft signal; navigate to cart; assert `CartTotalQuantity()` equals `expectedCount` |

---

## Questions

Questions return `QuestionAdapter<string>` (from `Text.of(...)`) or `QuestionAdapter<number>`
(`Numeric.sum(...)`). They are passed directly to `Ensure.that(question, matcher)` or `Wait.upTo(...).until(...)`.

| Question | Location | Returns | Assertion pattern |
|---|---|---|---|
| `CartItemCount()` | `src/questions/CartItemCount.ts` | Cached Knockout header cart counter text (`span.counter-number`), e.g. `"2"` | **Soft diagnostic signal only** (read inside `NoteCachedCartCounter`, never a hard assertion — the header counter is async customer-data telemetry) |
| `CartTotalQuantity()` | `src/questions/CartTotalQuantity.ts` | Summed numeric quantity across the server-rendered cart rows (`Numeric.sum(...)`), e.g. `3` | `equals(expectedCount)` (`number`) inside `VerifyCartQuantity` — the authoritative total-quantity oracle |
| `CartSubtotal()` | `src/questions/CartSubtotal.ts` | Price text including symbol, e.g. `"$45.00"` | `matches(exactMoneyPattern("45.00"))` |
| `OrderSummary.subtotal()` | `src/questions/OrderSummary.ts` | Checkout Order Summary subtotal, e.g. `"$90.00"` | `matches(exactMoneyPattern("90.00"))` — asserted at the payment step, before placing the order |
| `PaymentError.text()` | `src/questions/PaymentError.ts` | Decline error message text | `includes('declined')` (payment-failure scenario) |

Order confirmation asserts both `CheckoutPage.orderNumber` `isVisible()` AND
`Text.of(CheckoutPage.orderNumber).trim()` matching `/^\d+$/` (`ORDER_NUMBER_PATTERN`),
and post-decline cart integrity verifies `/checkout` pathname, `paymentSection` visibility,
and a formatted monetary total (`/\d+\.\d{2}/`) inside `orderSummaryBlock`.

**Why `exactMoneyPattern` for money:** The Luma store displays `$45.00`; the Gherkin spec states
`"45.00"`. `exactMoneyPattern("45.00")` (`src/config/money-match.ts`) stays currency-symbol-agnostic
and locale-safe while rejecting substring false positives such as `"$145.00"` or `"$45.009"`. Grand
totals are never asserted — only subtotals, which are price × quantity and unaffected by shipping or
tax configuration.

---

## Hooks and Fixtures

| Hook | File | Trigger | Action |
|---|---|---|---|
| `BeforeAll` | `src/hooks/browser.hooks.ts` | Once per run | Resolves the admin API token first (`MagentoApi.authenticate()`, failing fast before browser launch); launches the `BROWSER`-selected engine (default Chromium, headless by default); step timeout is set at module load from the engine tier |
| `Before` (no tag filter) | `src/hooks/browser.hooks.ts` | Every scenario | Resets browser state (clears cookies + local/session storage — per-scenario cart isolation, backlog #10) on the default path; under `TRACE=on-failure` creates a fresh isolated context+page instead; calls `engage(Cast.where(...))` |
| `After` (no tag filter) | `src/hooks/browser.hooks.ts` | Every scenario | Under `TRACE=on-failure`, finalises the isolated context via `finaliseTracedScenario` (`try/finally` guarantees `context.close()` even if `tracing.stop()` rejects) — retaining trace+video only on failure; a no-op when `TRACE` is unset |
| `AfterAll` | `src/hooks/browser.hooks.ts` | Once per run | Closes the browser |

All hooks are registered by Cucumber when `src/hooks/browser.hooks.ts` is loaded via the `require`
array in `cucumber.js`. On the default path the browser (and its single Playwright context, under
Serenity/JS v3's `using(browser)` wiring) is shared across the whole run; per-scenario isolation
comes from the `Before` state reset, not from a fresh browser.

**Step timeout and wait tiers are engine-aware** (`src/config/wait-durations.ts`, backlog #15). The
Cucumber step timeout is `setDefaultTimeout(cucumberStepTimeoutMilliseconds)` — **90 s Chromium /
120 s Firefox / 180 s WebKit**. Waits are ceilings drawn from the same per-engine policy (they
return as soon as the condition is met, never fixed sleeps):

| Tier (`waitFor.*`) | Chromium | Firefox | WebKit |
|---|---|---|---|
| `responsiveUi` | 15 s | 20 s | 25 s |
| `asynchronousUpdate` | 25 s | 30 s | 45 s |
| `complexRender` | 30 s | 45 s | 60 s |

Serenity's bare `Wait.until` has its own independent 5 s default, too short for cold KO.js renders —
hence the explicit tiers (see Magento-Specific Patterns). These are the single source for the numbers;
`architecture.md` references this module rather than repeating them.

---

## Magento-Specific Patterns

**Knockout.js async waits**
Every step that changes checkout state must wait for the next element to become visible before
proceeding. Never use hard waits (`setTimeout`, `page.waitForTimeout`) — and never rely on
Serenity's bare `Wait.until(...)`, whose **hardcoded 5 s default ceiling** is routinely exceeded
by KO.js renders on a cold store (this caused real CI flakes — session-notes v10 §2). The correct
pattern is an explicit ceiling:

```typescript
Click.on(CheckoutPage.shippingNextButton),
Wait.upTo(waitFor.complexRender)
    .until(CheckoutPage.flatRateOption, isVisible()),  // KO.js renders step 2
Click.on(CheckoutPage.flatRateOption),
```

**Country → state dependency**
The state/region dropdown is a Knockout.js component that renders only after a country is selected.
Always scroll into view and wait for it between the country and state selects:

```typescript
Select.option('United States').from(CheckoutPage.countrySelect),
Scroll.to(CheckoutPage.stateSelect),
Wait.upTo(waitFor.complexRender).until(CheckoutPage.stateSelect, isVisible()),
Select.option('Michigan').from(CheckoutPage.stateSelect),
```

**Product URL slugs**
Product page URLs are mapped by name in `src/config/product-slugs.ts` (consumed by
`StorefrontPage.urlFor(...)`). Add an entry to `PRODUCT_SLUGS` when introducing a new product:

```typescript
export const PRODUCT_SLUGS: Record<string, string> = {
    'Push It Messenger Bag': 'push-it-messenger-bag',
    'Fusion Backpack': 'fusion-backpack',
};
```

**Shipping method selector**
The `shippingMethodNextButton` uses the selector `.action.primary[data-role="opc-continue"]`
(`src/interactions/CheckoutPage.ts`). This may require adjustment depending on the Magento theme
version. Verify against the live target.

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `TimeoutExpiredError` on shipping form | `BASE_URL` unreachable, or KO.js still loading | Confirm the store is up (`curl http://localhost:8080/`); cold KO.js renders need the `Wait.upTo` ceilings above |
| State dropdown never becomes visible | Country selection not complete before wait fires | Confirm `Select.option(country)` is the last activity before `Wait.until(stateSelect, ...)` |
| `Cast.where` async error | Browser launch inside `Cast.where` synchronous callback | Browser launch must be in the `BeforeAll` hook; `Cast.where` is synchronous-only in Serenity/JS v3 |
| Only the first scenario passes; rest fail with "browser has been closed" | Browser launched/closed per scenario (the backlog #8 defect) | Launch once in `BeforeAll`, close in `AfterAll`; never per scenario |
| Cart counts accumulate across scenarios (e.g. expected 1, got 8) | Per-scenario state reset missing — guest cart keyed on session cookie leaks | Keep the `Before` hook's cookie + storage reset (backlog #10) |
| Subtotal assertion fails | Currency symbol present in displayed price or numeric mismatch | Use `matches(exactMoneyPattern(expectedAmount))` (`src/config/money-match.ts`) — currency-agnostic without substring false positives |
| All scenarios fail with connection refused | The local Docker store is not running (`BASE_URL` defaults to `http://localhost:8080`) | `GHCR_OWNER=gbrooks1970 docker compose -f docker-compose.yml -f docker-compose.ci.yml up -d --wait` — see `docs/docker-magento-setup.md` |
| `Select.option(state)` throws not found | State name mismatch with Magento region data | Verify the exact state name shown in the dropdown on the live store |
