# Magento Checkout Automation — Architecture Guide

**Version:** 4
**Last Updated:** 2026-12-26

---

## 1. Overview

- **Purpose:** Demonstrate senior test-automation architecture against the Magento Luma storefront guest checkout journey, using Spec-Driven Development, BDD, and the Screenplay pattern.
- **Surface type:** UI — Magento Luma storefront (Knockout.js checkout)
- **Language / Framework:** TypeScript 5.9 + Serenity/JS 3.50 + Playwright 1.66 + Cucumber 13 on Node 24 LTS (`.nvmrc`; exact pinned versions live in `package.json`)
- **Browser engine:** selected by the `BROWSER` env var (`chromium` default / `firefox` / `webkit`); Chromium is the required CI gate, Firefox/WebKit run non-blocking on `main`/schedule (see `qa-strategy.md`)
- **Test target:** `BASE_URL` env var — defaults to `http://localhost:8080`, the local Dockerised Magento 2.4.8 store (pre-baked GHCR images locally and in CI — see `docs/docker-magento-setup.md`).
- **Automation entry point:** `npm test` — runs Cucumber with `--tags "not @deferred"` (no scenario currently carries the tag; the full suite of 12 scenarios runs)

---

## 2. Project Composition

### Test Target (Subject Application)

The subject application is the Magento Open Source (Luma theme) storefront. It is an external application, not owned by this repository.

- **URL:** Configured via `BASE_URL` environment variable
- **Sample data:** Luma sample products assumed pre-loaded (`Push It Messenger Bag`, `Fusion Backpack`)
- **Key surface:** Guest checkout — shipping address → shipping method → payment → order confirmation
- **Async renderer:** Knockout.js — the checkout re-renders after each step via XHR; all waits must be on element state or network, never on time

### Test Runtime

- **Feature files:** `features/**/*.feature` — discovered by Cucumber; `@deferred` excluded
- **Step definitions:** `src/step-definitions/**/*.ts` — thin glue between Gherkin and Tasks
- **Screenplay interactions:** `src/interactions/` — PageElement definitions per page area
- **Screenplay tasks:** `src/tasks/` — composed activities
- **Screenplay questions:** `src/questions/` — state assertions
- **Hooks:** `src/hooks/browser.hooks.ts` — browser launched once per run (`BeforeAll`); per-scenario state reset (cookies + storage) in `Before` for cart isolation
- **API client:** `src/api/MagentoApiClient.ts` — Magento REST V1; Background steps verify product preconditions through it (admin token resolved once per run, ADR-0003)
- **Serenity config:** `src/serenity.config.ts` — crew: ArtifactArchiver, SerenityBDDReporter, ConsoleReporter, plus a Photographer added only when screenshots are enabled (`SCREENSHOTS`; default ON locally, OFF in CI — see `src/config/screenshots.ts`, ADR-0007)
- **Wait policy:** `src/config/wait-durations.ts` — engine-aware wait tiers and the per-engine Cucumber step timeout, defined once as ceilings (not fixed delays) and consumed everywhere; the concrete numbers live there and in `screenplay-guide.md`, not duplicated here

### Tooling

| Command | Purpose |
|---|---|
| `npm test` | Clean `docs/reports/` (`pretest`) and run the active 12-scenario suite (excludes `@deferred`) |
| `npm run test:smoke` | Clean `docs/reports/` (`pretest:smoke`) and run the 7-scenario non-ordering subset (state-mutating; needs a resettable target) |
| `npm run clean:reports` | Remove stale `.json`/`.png`/`traces/`/`videos/` from `docs/reports/` while preserving `.gitkeep` |
| `npm run test:unit` | Fast `node:test` policy, guard, oracle and negative-control units — no live store |
| `npm run audit:ci` | Fail-closed dependency-audit gate (`scripts/audit-ci.mjs`, `MAG-MAINT-06` / `M-3(a)`) |
| `npm run verify:dry-runs` | Counted Cucumber dry-runs asserting exact `12` default / `7` smoke scenarios with `SERENITY_ARCHIVE=off` (`MAG-MAINT-03`) |
| `npm run verify` | Full Docker-free gate (also run by CI's `audit` job): `tsc --noEmit` → `test:unit` → `audit:ci` → `verify:dry-runs` |
| `npx tsc --noEmit` | TypeScript type check (`strict`, `noUnusedLocals`, `noUnusedParameters`) |
| `npm run test:report` | Generate Serenity BDD HTML report from JSON artifacts |

Selected via environment: `BROWSER=chromium\|firefox\|webkit` (engine), `SCREENSHOTS=off\|failures\|all` (Photographer; default ON local / OFF CI), `TRACE=on-failure` (per-scenario trace+video, retained on failure), `SERENITY_ARCHIVE=off` (skip `ArtifactArchiver` on dry-runs), `HEADLESS=false` (visible browser), `BASE_URL` (target store; trailing slashes normalised once).

---

## 3. Folder Map

```
magento-checkout-automation/
├── features/                          # Gherkin specifications — committed before implementation (SDD)
│   ├── _manifest.md                   # Feature file index and coverage notes
│   ├── guest-checkout.feature         # Happy path: add to cart → order confirmation
│   ├── cart-management.feature        # Add, update quantity, remove
│   ├── checkout-validation.feature    # Required fields, invalid email
│   └── payment-failure.feature        # Active — deterministic decline via Portfolio_DeclinePayment (ADR-0005)
├── config/
│   └── expected-counts.json           # Single source of truth: 12 default / 7 smoke / 10 Serenity JSON
├── src/
│   ├── serenity.config.ts             # Crew configuration (optional ArtifactArchiver via SERENITY_ARCHIVE, SerenityBDDReporter, ConsoleReporter, optional Photographer)
│   ├── config/                        # Pure, side-effect-free policy & helper modules (unit-tested)
│   │   ├── base-url.ts                # BASE_URL trailing-slash normalisation
│   │   ├── serenity-archive.ts        # SERENITY_ARCHIVE=off toggle for dry-runs
│   │   ├── wait-durations.ts          # Engine-aware wait tiers + per-engine Cucumber step timeout (backlog #15)
│   │   ├── screenshots.ts             # SCREENSHOTS mode → optional Photographer crew member (ADR-0007)
│   │   ├── artifact-retention.ts      # Trace/video retain-on-failure decisions (CODEX-06)
│   │   ├── route-recovery.ts          # Per-engine checkout-route recovery policy (MAG-15, CODEX-06)
│   │   ├── target-host.ts             # BASE_URL localhost-safety check (R-09)
│   │   ├── product-slugs.ts           # Deterministic product-name → URL-slug map
│   │   ├── money-match.ts             # Boundary-safe money, order-number and summary matchers
│   │   └── css-escape.ts              # Safe CSS attribute escaping for product selectors
│   ├── hooks/
│   │   ├── browser.hooks.ts           # Auth-before-launch (BeforeAll); per-scenario reset (Before); TRACE isolated-context path
│   │   ├── trace-finalise.ts          # try/finally trace stop + context close + TRACE env diagnostics
│   │   └── artifact-slug.ts           # Scenario-name → filesystem-safe artifact slug
│   ├── interactions/                  # PageElement definitions & low-level Playwright interactions
│   │   ├── StorefrontPage.ts          # Product page elements (uses config/product-slugs.ts)
│   │   ├── CartPage.ts                # Cart page elements (CSS-escaped product selectors)
│   │   ├── CheckoutPage.ts            # Checkout steps: shipping (#shipping), method, payment, confirmation
│   │   ├── StabiliseCheckoutRoute.ts  # Engine-aware checkout-route recovery (probes #customer-email before double reload)
│   │   ├── SubmitCartQuantityUpdate.ts # Synchronised Update Cart POST + domcontentloaded reload
│   │   ├── WaitForCartPostHandler.ts  # Typed wait for jQuery mage-dataPost widget
│   │   ├── VerifyCartSeedAdoption.ts  # Asserts Portfolio_CartSeed HTTP 200 { ok: true }
│   │   └── NoteCachedCartCounter.ts   # Non-failing soft signal for cached header cart counter
│   ├── tasks/                         # Screenplay Tasks
│   │   ├── AddToCart.ts
│   │   ├── SeedGuestCart.ts           # Encapsulates REST guest-cart creation/population + AdoptSeededCart
│   │   ├── AdoptSeededCart.ts         # Verifies Portfolio_CartSeed adoption + returns to storefront (ADR-0006)
│   │   ├── BrowseStorefront.ts
│   │   ├── PlaceTheOrder.ts
│   │   ├── ProceedToCheckout.ts
│   │   ├── ProvidePaymentDetails.ts
│   │   ├── ProvideShippingDetails.ts  # Variants: valid(), withEmail(e), incomplete()
│   │   ├── RemoveFromCart.ts          # Decoupled from emptyCartMessage (waits for row delete button absence)
│   │   ├── SelectShippingMethod.ts
│   │   ├── UpdateCartQuantity.ts      # Synchronised POST/reload + updated row value verification
│   │   └── VerifyCartQuantity.ts      # Soft header signal + authoritative server-rendered row quantity check
│   ├── questions/                     # Screenplay Questions
│   │   ├── CartItemCount.ts           # Cached Knockout header cart counter (`span.counter-number`, soft signal only)
│   │   ├── CartTotalQuantity.ts       # Authoritative numeric sum of server-rendered cart row quantities
│   │   ├── CartSubtotal.ts
│   │   ├── OrderSummary.ts            # Checkout Order Summary subtotal (asserted at the payment step)
│   │   └── PaymentError.ts            # Decline message (payment-failure scenario)
│   ├── api/
│   │   ├── MagentoApiClient.ts        # REST V1 client with AbortSignal.timeout + relative CallAnApi path (ADR-0003)
│   │   └── magento-response-guards.ts # Hand-written runtime payload guards (MAG-MAINT-04)
│   ├── actors/                        # Reserved (.gitkeep) — actor setup handled via hooks/browser.hooks.ts
│   └── step-definitions/
│       ├── background.steps.ts        # Thin Given glue (product availability, guest context, SeedGuestCart)
│       ├── checkout.steps.ts          # When/Then for checkout journey + hardened order/decline oracles
│       ├── cart.steps.ts              # Thin When/Then for cart management
│       └── validation.steps.ts        # When/Then for validation scenarios
├── test/
│   └── unit/                          # Fast node:test policy, guard, oracle & negative-control units
├── scripts/
│   ├── audit-ci.mjs                   # Fail-closed dependency-audit gate (SEC-01 / MAG-MAINT-06)
│   ├── verify-dry-runs.mjs            # Counted default/smoke dry-run verifier (MAG-MAINT-03)
│   ├── clean-reports.mjs              # Local docs/reports/ cleaner preserving .gitkeep
│   ├── check-ghcr-images.mjs          # Preflight guard: exact 2 digest-pinned GHCR refs (MAG-MAINT-07)
│   ├── check-serenity-reports.mjs     # Post-suite guard: exact 10 valid Serenity JSON docs (MAG-MAINT-07)
│   └── check-compose-loopback.mjs     # Preflight guard: all published Compose ports on 127.0.0.1 (MAG-MAINT-08)
├── docs/
│   ├── adr/                           # Architecture Decision Records (0001–0007)
│   ├── implementation-logs/           # Immutable per-task development records
│   ├── implementation-plans/          # Approved plans + _index.md
│   ├── planning/                      # Future-work proposals + delivery register
│   ├── templates/                     # Project-specific document templates
│   ├── walkthroughs/                  # Empirical batch verification walkthroughs
│   ├── reports/                       # Serenity BDD output (runtime — gitignored; .gitkeep tracked)
│   ├── architecture.md                # This file
│   ├── dependency-audit-policy.md     # Audit policy, override removal triggers, Action SHA runbook
│   ├── docker-magento-setup.md
│   ├── screenplay-guide.md
│   ├── qa-strategy.md
│   ├── backlog.md
│   └── gherkin-style-guide.md
├── app/code/Portfolio/                # In-repo Magento test-fixture modules
│   ├── DeclinePayment/                #   deterministic decline via Observer/DeclineOrder.php (ADR-0005)
│   └── CartSeed/                      #   API-seeded-cart session binding (ADR-0006)
├── .github/workflows/
│   ├── ci.yml                         # e2e: preflight guards → audit (npm run verify) → suite → report guard → Pages
│   ├── bake.yml                       # Manual: install Magento once, push digest-pinned store-app/store-db to GHCR
│   └── dependency-audit.yml           # Weekly (Mon 06:00 UTC) + PR dependency audit with JSON evidence (XPS-01 D6)
├── .nvmrc                             # Explicit Node 24 LTS pin
├── docker-compose.yml                 # Digest-pinned local stack (nginx, phpfpm, mariadb, valkey, opensearch, rabbitmq)
├── docker-compose.ci.yml              # Digest-pinned overlay swapping in the pre-baked GHCR images
├── Dockerfile.store-app               # Digest-pinned pre-baked image definitions (built by bake.yml)
├── Dockerfile.store-db
├── cucumber.js                        # Cucumber profile — paths, tags, single stdout format, ts-node
├── tsconfig.json                      # CommonJS, ES2020, strict + noUnusedLocals/noUnusedParameters
├── package.json
└── package-lock.json
```

---

## 4. Runtime Sequence

What happens when `npm test` runs:

1. Cucumber discovers `features/**/*.feature`, skipping `@deferred` tagged files (none currently carry the tag)
2. `ts-node/register` (loaded via `requireModule`) compiles TypeScript on-the-fly
3. `src/serenity.config.ts` is required — configures ArtifactArchiver, SerenityBDDReporter, ConsoleReporter
4. `src/hooks/browser.hooks.ts` is required — registers `BeforeAll`, `Before` and `AfterAll` hooks
5. Once per run: `BeforeAll` resolves the admin API token first (`MagentoApi.authenticate()`, failing fast before browser launch) and then launches the engine selected by `BROWSER` (`resolveBrowserType()`, default Chromium). The Cucumber step timeout is set once at module load from the engine's tier (`setDefaultTimeout(cucumberStepTimeoutMilliseconds)`)
6. Per scenario: `Before` resets browser state (cookies + local/session storage — cart isolation), then calls `engage(Cast.where(...))` equipping the actor with `BrowseTheWebWithPlaywright` and `CallAnApi`. **Default (TRACE unset):** all scenarios share the reset context, byte-for-byte the pre-existing path. **`TRACE=on-failure`:** each scenario instead gets a freshly-created isolated context+page (`usingPage`) recording a trace+video, retained only on failure and deleted on pass (see `src/config/artifact-retention.ts`)
7. Cucumber matches Gherkin steps to step definitions in `src/step-definitions/`
8. Step definitions call `actorCalled('User').attemptsTo(Task...)` or `Ensure.that(Question, matcher)`
9. Tasks decompose to Interactions (`Click`, `Enter`, `Navigate`, `Wait`, `Select`) against Playwright via Serenity/JS web; the exploratory engines additionally recover a stalled checkout route via `StabiliseCheckoutRoute` (Chromium never recovers — a broken button must fail the required gate; see `src/config/route-recovery.ts`, MAG-15)
10. Waits are ceilings drawn from the engine-aware tiers in `src/config/wait-durations.ts` (`waitFor.responsiveUi` / `asynchronousUpdate` / `complexRender`), returning as soon as the Knockout.js condition is met — never fixed sleeps. The concrete per-engine seconds live in that module and `screenplay-guide.md`; they are not restated here
11. Once per run: `AfterAll` closes the browser
12. `ArtifactArchiver` writes Serenity JSON artifacts to `docs/reports/`
13. `SerenityBDDReporter` emits structured BDD events; `npm run test:report` converts to HTML living documentation (published to GitHub Pages by CI)

---

## 5. Magento-Specific Constraints

| Area | Constraint | Reason | Decision |
|---|---|---|---|
| KO.js async checkout | `Wait.until(element, isVisible())` on every step transition; no hard waits | Each checkout step re-renders asynchronously after XHR | ADR-0004 |
| Indexer and cache | CI must run `bin/magento indexer:reindex` and `cache:flush` before tests | Product and price changes are not visible on the storefront until reindexed | ADR-0003 |
| Payment testing | `payment-failure.feature` runs against the in-repo `Portfolio_DeclinePayment` module | A real gateway sandbox would add secrets, network dependency and a cross-origin iframe; the custom module declines deterministically with none of those | ADR-0005 |
| Test data setup | API-driven via `MagentoApiClient.ts` | UI-based product setup is slow and brittle under Magento's EAV model | ADR-0003 |
| Assertion currency | Subtotals use `matches(exactMoneyPattern(expectedAmount))` (`src/config/money-match.ts`) | Currency symbol in displayed price varies by locale; boundary-safe matching stays locale-safe while rejecting substring false positives (`$145.00`, `$45.009`) | `docs/gherkin-style-guide.md` |
| Scope leakage | Test data must be scoped to a dedicated website/store view | Magento configuration, pricing, and catalogue all scope to store view | Mitigated via API setup |
| State field | Country must be selected before state dropdown renders | State is a dependent KO.js component; `Wait.until(stateSelect, isVisible())` required between the two selects | `src/tasks/ProvideShippingDetails.ts` |

---

## 6. Known Issues / Technical Debt

See [`docs/backlog.md`](backlog.md) as the single authoritative ledger of delivered items,
maintenance records, and parked limitations (including exploratory Firefox/WebKit promotion
status under Item #15).
