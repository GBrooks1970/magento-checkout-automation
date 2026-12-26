# Source layout

The implementation follows the Screenplay pattern. The layers below map onto the
folders in `src/`. The guiding rule is that each layer speaks at one level of
abstraction, and step definitions stay thin.

## How a step flows through the layers

A Gherkin step lands in a step definition, which is glue and nothing more. The
step definition asks an Actor to perform a Task. The Task is written in domain
language and is composed of smaller Interactions, which use an Ability to act on
the system. Assertions are made by asking the Actor a Question.

```
features/  ->  step-definitions/  ->  tasks/  ->  interactions/  ->  abilities
                                         |
                                     questions/   (for assertions)
```

## Folders

`config/` holds pure, side-effect-free policy and helper modules unit-tested
under `test/unit/`: engine wait tiers (`wait-durations.ts`), screenshot modes
(`screenshots.ts`), trace/video retention (`artifact-retention.ts`), route
recovery (`route-recovery.ts`), localhost credential safety (`target-host.ts`),
product URL slugs (`product-slugs.ts`), `BASE_URL` normalisation
(`base-url.ts`), archive toggling (`serenity-archive.ts`), boundary-safe money
and order-number matchers (`money-match.ts`), and CSS selector escaping
(`css-escape.ts`).

`hooks/` holds Cucumber lifecycle hooks (`browser.hooks.ts`: API auth before
browser launch, per-scenario isolation, `TRACE=on-failure` isolated contexts),
`try/finally` trace teardown (`trace-finalise.ts`), and artefact slug generation
(`artifact-slug.ts`).

`actors/` is reserved (`.gitkeep`); actor engagement (`Cast.where(...)` with
`BrowseTheWebWithPlaywright` and `CallAnApi`) lives in `hooks/browser.hooks.ts`
because `Cast.where` is synchronous while Playwright launch is async. The actor
is bound generically as `actorCalled('User')`.

`tasks/` holds high-level domain actions an Actor performs, such as `AddToCart`,
`SeedGuestCart`, `AdoptSeededCart`, `ProceedToCheckout`, `ProvideShippingDetails`,
`SelectShippingMethod`, `ProvidePaymentDetails`, `PlaceTheOrder`,
`UpdateCartQuantity`, `RemoveFromCart`, and `VerifyCartQuantity`.

`interactions/` holds PageElement maps (`StorefrontPage`, `CartPage`,
`CheckoutPage`) and custom Playwright interactions (`StabiliseCheckoutRoute`,
`SubmitCartQuantityUpdate`, `WaitForCartPostHandler`, `VerifyCartSeedAdoption`,
`NoteCachedCartCounter`).

`questions/` holds queries an Actor asks about system state: `CartTotalQuantity`,
`CartSubtotal`, `OrderSummary`, `PaymentError`, and `CartItemCount` (soft header
counter signal only).

`api/` holds the Magento REST V1 client (`MagentoApiClient.ts`, with
`AbortSignal.timeout`) and hand-written runtime response guards
(`magento-response-guards.ts`). See ADR 0003 and ADR 0006.

`step-definitions/` holds the thin Cucumber glue (`background.steps.ts`,
`cart.steps.ts`, `checkout.steps.ts`, `validation.steps.ts`) mapping Gherkin
steps to Tasks and Questions.
