# Magento Checkout Test Automation

[![e2e](https://github.com/GBrooks1970/magento-checkout-automation/actions/workflows/ci.yml/badge.svg)](https://github.com/GBrooks1970/magento-checkout-automation/actions/workflows/ci.yml)

A portfolio repository demonstrating senior test-automation architecture against
Magento (Adobe Commerce open source). The target surface is the storefront guest
checkout journey, browse through to order confirmation, underpinned by API-driven
test-data setup.

This is a showcase of test design and patterns, not a product. The intended
reader is a hiring manager or technical lead assessing automation-architect
capability. It is bounded deliberately: one journey, reviewable in roughly
fifteen minutes.

## Development Workflow

See the [canonical backlog](docs/backlog.md) for current maintenance status and
open candidates, the [plan index](docs/implementation-plans/_index.md) for
approved plans (including [`MAG-MAINT-09` v1](docs/implementation-plans/2026-12-23_mag-maint-09-xps-01-tranche-3-remediation.md)),
and the [architecture](docs/architecture.md), [QA strategy](docs/qa-strategy.md),
[decisions](docs/adr/) and [audit policy](docs/dependency-audit-policy.md).

When starting, resuming or delegating work, answer these questions.

  - **What is current?** Reconcile the [backlog](docs/backlog.md), branch, PRs,
    checks, latest handover and [plan index](docs/implementation-plans/_index.md).
    Ask the maintainer for missing evidence. Resolve conflicts before proceeding.
  - **Is a plan required?** Plan substantive changes, including dependencies and
    documentation policy. Within existing authority, read-only investigation,
    planning, meaning-preserving typos, factual status updates and routine records
    are exempt. Record why an exemption applies. Keep all local checks.
  - **Who approved this version?** Use the [template](docs/templates/implementation-plan.template.md).
    Save the design, index it, present it in full and stop for explicit owner
    approval. Record the decision and commit the approved plan and index before
    implementation. Keep private evidence with the maintainer.
  - **May work continue?** Check the item, version, scope, decision and approval
    commit each time. A worklist or passing build cannot grant approval. Stop on
    missing, stale, withdrawn or superseded authority. Respect all recorded holds.
    For material changes link a new version and seek fresh approval. Unattended
    workers must report the blocker and skip dependent work.

### Project checks

Use the [CI workflow](.github/workflows/ci.yml) for the exact steps and pins.

Run `npm ci` and `npm run verify` for types (`tsc --noEmit`), `node:test` units
(including negative controls), the fail-closed dependency audit (`npm run audit:ci`),
and counted `default` (12) / `smoke` (7) dry runs (`npm run verify:dry-runs`,
with `SERENITY_ARCHIVE=off`). A dry run cannot establish checkout behaviour.

Follow [Running the suite](#running-the-suite) on an isolated stack. Check
Docker storage, image availability and the pinned Compose overlay first.
Require readiness, the Chromium suite and populated Serenity reports. Check
that preflight actually enabled the suite. Record Firefox and WebKit results
separately on main. Both are exploratory. Leave image baking out of routine
verification. Tear down only the stack created for the check.

### Delivery and handover

Work on a branch. Record the tested revision and every failed, blocked or skipped
check alongside passing evidence. Open a draft PR within the agreed scope.
The owner decides each merge separately. Verify the resulting main commit,
CI and applicable Pages content before recording delivery. Append actual
results and differences to the approved plan. Reconcile the index and affected
records. For handover, cite
[implementation logs](docs/implementation-logs/) and [walkthroughs](docs/walkthroughs/).
State the next permitted action and outstanding owner decisions.

## Why the checkout journey

Checkout is the hardest surface on the storefront. It is built on Knockout.js,
it is asynchronous, multi-step, and state-dependent. Proving competence here is
the point. It also forces the single highest-value pattern this repository sets
out to demonstrate: setting up state through the API, then asserting through the
UI. And it maps to a real, money-critical user goal, which gives the BDD and
Screenplay layers a meaningful narrative to carry.

The choice was deliberate over the easier admin or catalogue surfaces. See
`docs/adr/` for the reasoning recorded as decisions.

## The methodology stack

Three practices layer here. They do not compete.

Spec-Driven Development sits on the outer loop and answers what and why. The
Gherkin feature files in `features/` are the specification. They are written and
committed before any step definitions exist, and the commit history is meant to
show that ordering plainly.

BDD provides the language. Scenarios are declarative and written in business
terms, with no UI mechanics leaking into the feature files.

The Screenplay pattern provides the implementation architecture. Actors perform
Tasks through Abilities and ask Questions. This replaces Page Objects. Tasks are
written to read like the Gherkin steps that drive them.

## Tooling

| Concern | Choice | Note |
|---|---|---|
| Screenplay framework | Serenity/JS | First-class Playwright and Cucumber integration, TypeScript, living-documentation reports. Hand-rolling Screenplay was an option; choosing not to reinvent the wheel is the senior call. |
| UI driver | Playwright | Stronger multi-context handling and network interception than the alternatives, which the KO.js checkout needs. |
| Language | Cucumber + Gherkin | Declarative scenarios, business language. |
| Runtime | TypeScript | |

The reasoning behind each choice is recorded in `docs/adr/`.

## Repository layout

```
.
├── README.md
├── .nvmrc                         # Explicit Node 24 LTS runtime pin for CI
├── config/
│   └── expected-counts.json       # Single source of truth: 12 default / 7 smoke / 10 Serenity JSON
├── docs/
│   ├── adr/                       # Architecture Decision Records (0001–0007)
│   ├── implementation-logs/       # Immutable per-task implementation logs
│   ├── implementation-plans/      # Approved implementation plans and _index.md
│   ├── planning/                  # Future-work proposals and delivery register
│   ├── walkthroughs/              # Empirical batch verification walkthroughs
│   ├── gherkin-style-guide.md     # Good vs bad Gherkin, with a refactored example
│   └── reports/                   # Serenity JSON/PNG artefacts (runtime, gitignored; .gitkeep tracked)
├── features/                      # Executable Gherkin specs, committed first (SDD)
├── src/
│   ├── config/                    # Pure policy modules (wait tiers, screenshots, base-url, money/CSS helpers)
│   ├── hooks/                     # Browser lifecycle hooks, artifact slugs, try/finally trace teardown
│   ├── tasks/                     # AddToCart, SeedGuestCart, ProceedToCheckout, VerifyCartQuantity, etc.
│   ├── interactions/              # PageElements + Playwright interactions (StabiliseCheckoutRoute, etc.)
│   ├── questions/                 # CartTotalQuantity, CartSubtotal, OrderSummary, PaymentError, CartItemCount
│   ├── api/                       # REST V1 client + hand-written runtime response guards
│   ├── step-definitions/          # Thin Cucumber glue: Gherkin to Tasks/Questions
│   └── actors/                    # Reserved (.gitkeep); actor cast engaged in hooks/browser.hooks.ts
├── app/code/Portfolio/            # In-repo Magento test-fixture modules (DeclinePayment, CartSeed)
├── scripts/                       # Fail-closed audit, dry-run, report-hygiene, GHCR and loopback guards
├── test/unit/                     # Fast node:test policy and negative-control unit suites
├── .github/workflows/             # ci.yml (e2e + Pages), bake.yml (GHCR store bake), dependency-audit.yml (weekly)
├── docker-compose.yml             # Digest-pinned local infrastructure stack (loopback-only :8080)
└── docker-compose.ci.yml          # Digest-pinned pre-baked GHCR store overlay
```

## Running the suite

**Requires Node.js 24 LTS** (pinned in `.nvmrc` for CI; `engines.node` in `package.json` accepts `"^22.22.2 || ^24.15.0 || >=26"`).

```bash
# install exact locked dependencies
npm ci

# run all Docker-free checks (tsc, units, fail-closed audit:ci, counted dry-runs)
npm run verify

# install the Playwright browsers (once per machine)
npx playwright install chromium firefox webkit
```

The suite runs against the local Dockerised Magento store (the same store CI
uses). The quickest bring-up pulls the pre-baked public GHCR images — no Magento
install, no Marketplace keys, no secrets:

```bash
# bring up the complete store (~5–10 min first start: pull + DB restore).
# GHCR_OWNER names the (lowercase) GHCR namespace holding the baked images —
# the overlay interpolates it so forks pull their own images; put it in a
# .env file next to docker-compose.yml to stop typing it (compose auto-loads it)
GHCR_OWNER=gbrooks1970 docker compose -f docker-compose.yml -f docker-compose.ci.yml up -d --wait

# run the full suite (12 scenarios — BASE_URL already defaults to this store)
npm test
```

The pre-baked images carry everything the suite needs: Luma sample data, the
`Portfolio_DeclinePayment` test module for the payment-failure scenario, admin
2FA disabled for the API-driven Background, and the test admin credentials.
Placing real orders is fine — the store is disposable; tear down with
`GHCR_OWNER=gbrooks1970 docker compose -f docker-compose.yml -f docker-compose.ci.yml down -v`.

**Non-ordering subset.** The `smoke` profile (`npm run test:smoke`) runs the 7
scenarios that neither place an order nor exercise the decline module (tags
`not @deferred and not @placesOrder and not @usesDeclineModule`) — filter by this
profile, **not** by CLI path or `feature:line` arguments, which the default
profile's path glob overrides. It is **not read-only and not shared-store-safe**:
the included cart and checkout-validation scenarios still mutate state (add to
cart, submit the shipping step), so run it against the **dedicated, resettable**
Docker store, not a shared or public storefront.

> An earlier README recommended running the smoke subset against a public Luma
> demo (Magebit). That path no longer works: the Background now verifies product
> preconditions through the Magento admin REST API on every scenario, and a
> public demo will not honour the test credentials. Use the local store.

**From-scratch install.** Only needed to change what is baked into the images —
see `docs/docker-magento-setup.md` for the full runbook (requires Adobe
Marketplace auth keys) and the image-baking strategy CI uses.

### Environment variables

| Variable | Default | Purpose |
|---|---|---|
| `BASE_URL` | `http://localhost:8080` | Target store base URL — the default matches the local Docker store. Point it elsewhere only at a store you own (the Background mints an admin token there). |
| `HEADLESS` | `true` | Set `false` to watch the browser during a run. |
| `BROWSER` | `chromium` | Playwright engine: `chromium` \| `firefox` \| `webkit` (case-insensitive). Explicit waits and the Cucumber step ceiling follow the selected engine's central policy in `src/config/wait-durations.ts`. Chromium is the required CI gate; Firefox/WebKit are non-blocking weekly/main legs pending Item #15's three-run, zero-recovery promotion gate. An unrecognised value fails fast at module import (`src/config/wait-durations.ts`). For local WebKit runs, see the `magento.test` loopback setup in `docs/docker-magento-setup.md`. |
| `SCREENSHOTS` | `all` locally, `off` in CI | Screenshots in the Serenity report: `off` \| `failures` \| `all`. Unset → **on (every interaction) locally, off in CI** (CI detected via `CI=true`). An explicit value overrides the environment default; an unrecognised non-empty value warns to stderr and falls back to the environment default. Recommended CI opt-in for debugging: `SCREENSHOTS=failures`. See `docs/adr/0007-screenshots-in-reports.md`. |
| `TRACE` | *(unset / off)* | Per-scenario Playwright trace (`.zip`) + video (`.webm`) capture on failure: `on-failure` \| `off`. Retained under `docs/reports/{traces,videos}/` only when a scenario fails and deleted on pass (`src/hooks/trace-finalise.ts`). Unrecognised non-empty values warn to stderr and default to off. |
| `SERENITY_ARCHIVE` | *(on)* | Set `SERENITY_ARCHIVE=off` to skip `ArtifactArchiver` registration (used automatically by `npm run verify:dry-runs` so dry-runs never write JSON into `docs/reports/`). `pretest` / `pretest:smoke` also run `npm run clean:reports` before live runs while preserving `docs/reports/.gitkeep`. |
| `MAGENTO_ADMIN_TOKEN` | *(unset)* | Admin bearer token for the API-driven Background (ADR-0003). If set, used directly. |
| `MAGENTO_ADMIN_USERNAME` | `admin` *(localhost only)* | Used to **mint** an admin token when `MAGENTO_ADMIN_TOKEN` is unset. The default applies only when `BASE_URL` resolves to localhost; against any other host this must be set explicitly. |
| `MAGENTO_ADMIN_PASSWORD` | `Password123!` *(localhost only)* | Password for token minting (the Docker test-target admin password). Same localhost-only default as the username — required explicitly for any non-localhost target. |

The Background step verifies product preconditions through the Magento REST API, so it needs an
admin token. The suite resolves one once per run (`MagentoApi.authenticate()` in the `BeforeAll`
hook): it uses `MAGENTO_ADMIN_TOKEN` if provided, otherwise mints one from the admin
username/password. **Magento 2.4.x blocks admin-token issuance until admin 2FA is disabled** on the
test target — see `docs/admin-api-token-guide.md` and `docs/docker-magento-setup.md` (step 6c).
Never commit a real token; the defaults above are local Docker test-target credentials only.
For that reason the `admin`/`Password123!` fallback applies **only when `BASE_URL` resolves to
localhost**: against any other host, `authenticate()` fails fast unless you supply
`MAGENTO_ADMIN_TOKEN` or both `MAGENTO_ADMIN_USERNAME` and `MAGENTO_ADMIN_PASSWORD`, rather than
probing a real store with guessable defaults (review R-09).

## Continuous integration

`.github/workflows/ci.yml` (the `e2e` workflow) runs on every push to `main` and on pull requests.
It pulls two pre-baked GHCR images (built once by `.github/workflows/bake.yml`), starts the full
Magento stack via `docker compose`, runs the active suite, and publishes the Serenity BDD living
documentation to GitHub Pages.

**Living documentation:** https://gbrooks1970.github.io/magento-checkout-automation/

The pre-baked images eliminate the ~30-min from-scratch Magento install from each CI run, keeping
total pipeline time under 25 minutes. See `docs/docker-magento-setup.md` for the image strategy and
`docs/adr/0003-api-driven-test-data-setup.md` for the API-driven Background that runs on every scenario.

Two deliberate quirks of the report pipeline, so they don't read as mistakes: the suite archives
its Serenity JSON to `docs/reports/` (gitignored) and the HTML report is rendered from there to
`target/site/serenity`, which is what Pages publishes — a two-stage path, not a misconfiguration.
And the Pages deploy runs **even when the suite fails** (`always()` on `main`), so a broken run
still produces inspectable living documentation: if you ever see failing scenarios in the
published report while the badge is red, that is the publish-on-failure policy working as
intended, not a stale deploy.

## Design decisions

The architectural decisions are recorded as short ADRs in `docs/adr/`:

- Screenplay over Page Objects
- Serenity/JS as the framework
- API-driven test-data setup
- Playwright over Cypress
- Deterministic payment failure via an in-repo Magento module
- API guest-cart seeding, session-bound via an in-repo test-fixture endpoint
- Screenshots in Serenity living-documentation reports (ADR-0007)

## Status

The single authoritative ledger of delivered items, maintenance candidates, and
CI verification evidence lives in [`docs/backlog.md`](docs/backlog.md).

- **December maintenance & scheduled baseline.** The 9 December audit repair run
  ([48332402863](https://github.com/GBrooks1970/magento-checkout-automation/actions/runs/48332402863):
  Chromium 12/12, Firefox 12/12, WebKit 9/12), the 9 December workflow merge run
  ([48335539543](https://github.com/GBrooks1970/magento-checkout-automation/actions/runs/48335539543):
  Chromium 12/12, Firefox 12/12, WebKit 11/12), and the 21 December scheduled `main`
  run ([50816307582](https://github.com/GBrooks1970/magento-checkout-automation/actions/runs/50816307582):
  all 7 jobs green) kept required CI and live Pages green.
- **Tranche 3 remediation (`MAG-MAINT-09` / `XPS-01`).** Aligns Serenity/JS 3.50,
  Playwright 1.66, Cucumber 13 and Node 24 LTS (`.nvmrc`), adds weekly
  `.github/workflows/dependency-audit.yml` (`XPS-01` D6), hardens all CI/Compose
  verdict scripts and UI/API oracles with failing negative controls, and clears
  all five maintenance candidates tracked in [`docs/backlog.md`](docs/backlog.md).

Backlog items #1–#15 are delivered. The full suite has **12 scenarios, 94 steps** against the
pre-baked Dockerised Magento 2.4.8 store, including the payment-failure
scenario, which declines deterministically via the in-repo
`Portfolio_DeclinePayment` test-fixture module (no gateway sandbox, secrets, or
network dependency — see `docs/adr/0005-deterministic-payment-failure.md`).
Backgrounds are fully API-driven: product preconditions are verified through the
Magento REST API on every scenario, and cart preconditions are seeded through the
REST guest-cart endpoints, bound to the browser session via the in-repo
`Portfolio_CartSeed` endpoint (`docs/adr/0006-api-guest-cart-seeding.md`). The
workflow badge above reflects the current `main` state, and the
Serenity living documentation publishes to GitHub Pages on every `main` run. Items **#13**
(trace + video capture on failure, gated off by default behind `TRACE=on-failure`) and **#14**
(cross-browser run matrix) are also delivered: CI runs Chromium (required) on every push and PR,
with Firefox and WebKit running non-blocking on a weekly schedule and on `main`. Item **#15**
centralised engine-aware wait ceilings and resolved the live, engine-specific viewport and cart
state failure modes; local Docker validation on 2026-07-20 finished 12/12 on each engine. Those two
exploratory legs are intentionally not promoted yet: each must produce three consecutive eligible
weekly/main CI runs at 12/12 with no `[MAG-15 ... recovery]` telemetry before its
`continue-on-error` setting is removed. The running counter is tracked in the **promotion tracker**
in `docs/qa-strategy.md` (currently Firefox 0/3, WebKit 0/3), and each exploratory CI leg prints a
`MAG-15 promotion` line in its run summary showing whether that run was eligible. See
`docs/backlog.md` for full status and evidence.

## Licence

[MIT](LICENSE) — © 2026 Gary Brooks.

The MIT licence covers the original automation code, test fixtures, and documentation in this
repository. Magento Open Source, container images, and third-party dependencies remain subject to
their own licence terms.
