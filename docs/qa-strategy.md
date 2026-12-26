# QA Strategy — Magento Checkout Automation

**Version:** 3
**Last Updated:** 2026-12-26

---

## 1. Objectives

1. Demonstrate a non-flaky, API-setup + UI-assertion E2E suite against the most complex surface on the Magento storefront — the Knockout.js guest checkout.
2. Show that BDD feature files are a specification first and an automation harness second — evidenced by the commit history (specs committed before step definitions).
3. Document and mitigate the Magento-specific traps (async rendering, indexer/cache lag, scope leakage) that cause flakiness in naive implementations.
4. Produce living documentation from test runs that a portfolio reviewer can read without running the suite.

---

## 2. Test Inventory

| Feature file | Scenarios | Scope | Tags | CI status |
|---|---|---|---|---|
| `features/guest-checkout.feature` | 5 (2 + a 3-row quantity outline) | Happy path: add to cart → shipping → payment → confirmation; subtotal checks | `@placesOrder` on the order-placing scenarios | Active |
| `features/cart-management.feature` | 4 | Add single product, add multiple products, update quantity, remove item | — | Active |
| `features/checkout-validation.feature` | 2 | Reject checkout with missing fields; reject with invalid email | — | Active |
| `features/payment-failure.feature` | 1 | Declined card reported to shopper; cart intact | `@usesDeclineModule` (`@deferred` removed 2026-06-09) | Active — deterministic decline via `Portfolio_DeclinePayment` (ADR-0005) |

**Total active scenarios:** 12 (94 steps — the figure CI runs green: 12/12, 94/94)
**Deferred scenarios:** 0
**Smoke subset:** the `smoke` profile (`not @deferred and not @placesOrder and not @usesDeclineModule`)
runs the 7 non-ordering scenarios. It is **not read-only** — the included cart and
checkout-validation scenarios mutate state (add to cart, submit the shipping step) — so it needs a
**dedicated, resettable** target (the disposable Docker store), **not** a shared or non-resettable
store. Its guarantee is only that no order is placed and the always-declining fixture is not run.

---

## 3. Automation Gates

Gates that must pass before a merge is accepted:

1. **Full Docker-free verification (`npm run verify`, enforced in CI `audit` job)** — runs:
   - TypeScript type check (`npx tsc --noEmit` with `strict`, `noUnusedLocals`, `noUnusedParameters`) — zero errors
   - Policy & negative-control unit tests (`npm run test:unit`) — all `node:test` suites pass
   - Fail-closed dependency audit gate (`npm run audit:ci`, `scripts/audit-ci.mjs`) — 0 HIGH/CRITICAL findings, failing closed after 3 inconclusive retries (`MAG-MAINT-06`)
   - Counted Cucumber dry-runs (`npm run verify:dry-runs`, `scripts/verify-dry-runs.mjs` with `SERENITY_ARCHIVE=off`) — asserts exact `12` default and `7` smoke scenarios from `config/expected-counts.json` (`MAG-MAINT-03`)
2. **Preflight supply-chain & network boundary guards (CI `preflight` job)** — runs `scripts/check-ghcr-images.mjs` (exact 2 digest-pinned GHCR refs) and `scripts/check-compose-loopback.mjs` (every published Compose port across all services binds `host_ip: 127.0.0.1`)
3. **Active scenario suite (`npm test`, required Chromium leg)** — all 12 scenarios pass against the pre-baked Dockerised Magento 2.4.8 store (`pretest` cleans stale `docs/reports/` artefacts via `scripts/clean-reports.mjs`)
4. **Serenity BDD report guard & HTML render** — `scripts/check-serenity-reports.mjs` asserts exact `10` valid, non-empty JSON documents from `config/expected-counts.json` (9 single Scenarios + 1 aggregated 3-row Outline), followed by `npm run test:report`
5. **Weekly & PR dependency audit (`.github/workflows/dependency-audit.yml`, `XPS-01` D6)** — captures prod + full JSON audit artefacts, enforces zero production advisories (`--omit=dev`) and `npm run audit:ci`

The `e2e` GitHub Actions workflow (`.github/workflows/ci.yml`) enforces Gates 1–4 on every push
to `main` and on every pull request; `deploy-pages` checks actual `github-pages` artefact presence
on `main` before deploying.

---

## 4. Metrics and Reporting

- **Run artifacts:** Serenity BDD JSON written to `docs/reports/` by `ArtifactArchiver` on every run
- **Living documentation:** `npm run test:report` converts JSON to HTML; CI publishes it to GitHub Pages on every `main` run — https://gbrooks1970.github.io/magento-checkout-automation/
- **Flake monitoring:** The `@deferred` tag quarantines scenarios that cannot yet run reliably; it was used to hold `payment-failure.feature` out of every run until the deterministic decline module existed (removed 2026-06-09 — the quarantine demonstration in full). Any scenario that begins flaking under normal conditions should be tagged `@deferred` (the single quarantine vocabulary — it is the tag both Cucumber profiles exclude via `not @deferred`, so an `@deferred` scenario is actually held out of every run; there is no `not @pending` filter, so a `@pending` tag would not quarantine anything) with a comment explaining the instability trigger
- **Baseline:** All 12 active scenarios must pass on every run against the Dockerised target; zero tolerance for intermittent failures

### Screenshots in the report

The Serenity report can embed browser screenshots, captured by the `Photographer` crew member
(`src/config/screenshots.ts`, wired in `src/serenity.config.ts`). They are **configurable by
environment** via `SCREENSHOTS` (`off` | `failures` | `all`):

- **Local default: on (every interaction)** — local runs are exploratory and the illustrated report
  is the point; no env var needed.
- **CI default: off** — CI publishes the report on every green `main` push, so capturing every
  interaction would bloat the published Pages artifact and slow the cold store. CI's signal is the
  badge; screenshots there are a deliberate debugging aid. Recommended CI opt-in: `SCREENSHOTS=failures`
  on the PR leg, leaving the every-push published report lean.

Screenshots are **artifacts, not assertions** — a capture failure is logged and never fails a step,
so the non-flaky guarantee is preserved. The `Photographer` is a crew member, not a Cucumber
formatter, so it does not compete for the single stdout formatter slot (see §3 and ADR-0002). See
`docs/adr/0007-screenshots-in-reports.md` and `docs/planning/proposals/0001-screenshots-in-test-reports.md`.

---

## 5. Risk-Based Focus

| Tier | Area | Risk | Mitigation |
|---|---|---|---|
| High | Knockout.js checkout async | Steps fire before KO.js has re-rendered, causing element-not-found or stale-element errors | Semantic, engine-aware `Wait.until(...)` ceilings; scroll present-but-off-viewport controls before visibility assertions; zero fixed delays — see `src/config/wait-durations.ts` and `docs/screenplay-guide.md` |
| High | Magento indexer / cache | Products created or modified via API are not visible on the storefront until `indexer:reindex` and `cache:flush` run | CI startup sequence must include both commands before any test run |
| High | Live test target availability | The original public sandbox died (SSL 526); shared demos are nondeterministic | Resolved: Dockerised Magento 2.4.8 store, pre-baked as GHCR images for CI — see `docs/docker-magento-setup.md` |
| Medium | Async order processing | Order state (e.g. "Pending") may not be set immediately after placement on Commerce edition | Poll or wait on order state; avoid immediate state assertions |
| Medium | API / UI parity lag | Test data created via REST API not yet visible when the first UI step fires | Ensure reindex + cache flush runs between API setup and UI navigation |
| Medium | Layered caching | Pass-then-fail on identical input usually means stale FPC, block cache, or Varnish | Flush Varnish and Magento cache in CI before test run |
| Low | Store/website scope | Product prices and configuration scope to store view; cross-scope leakage can cause price assertion failures | Use dedicated test products scoped to the test store view |
| Low | EAV data model | UI-based product creation is slow and brittle | API-driven setup only — no UI product creation in the test suite |

### Engine-aware wait policy

All explicit wait ceilings come from `src/config/wait-durations.ts`; tasks and step definitions
select a semantic tier rather than embedding an engine-specific number. These are maximum polling
ceilings, never fixed sleeps: a satisfied condition returns immediately.

| Engine | Responsive UI | Async update | Complex render | Route transition | Cucumber step |
|---|---:|---:|---:|---:|---:|
| Chromium | 15 s | 25 s | 30 s | 15 s | 90 s |
| Firefox | 20 s | 30 s | 45 s | 10 s | 120 s |
| WebKit | 25 s | 45 s | 60 s | 10 s | 180 s |

Chromium is the strict required gate. Firefox and WebKit can recover from an observed stuck
cart-to-checkout transition; WebKit also performs a clean canonical reload after reaching checkout
because its first Knockout bootstrap can remain permanently stuck. Every such fallback writes a
`[MAG-15 ... recovery]` message to stderr. Promote an exploratory engine only after its fallback is
no longer needed and three consecutive eligible weekly/main CI runs finish 12/12 with zero MAG-15
recovery messages; promote one engine at a time (backlog #15).

#### Promotion tracker (Firefox/WebKit → required)

This is the **single tracked record** of the three-run promotion counter, so the evidence is
observable rather than remembered (Opus_4_8 v2 Risk 3). A run is **eligible** when it is a
`main`/schedule run that finished 12/12 for that engine **with zero `[MAG-15 ... recovery]`
messages**; a recovery message or any non-pass resets that engine's streak to 0. Each Firefox/WebKit
CI leg prints its own contribution as a `MAG-15 promotion` line in the run summary (engine, scenario
pass count, recovery-telemetry present/absent, eligible yes/no) — read those to update the tally
below when a `main`/schedule run completes. At **3/3** with the fallback no longer firing, remove
that engine's `continue-on-error` and record the promotion here.

| Engine | Consecutive eligible runs | Last eligible run | Notes |
|---|:---:|---|---|
| Firefox | 0 / 3 | — | Streak reset by MAG-15 recovery telemetry on the exploratory legs (backlog #14/#15 drift). |
| WebKit | 0 / 3 | — | As above; WebKit historically the slower engine against this storefront. |

> Counter as of 2026-12-26 (`MAG-MAINT-09` reconciliation; prior 2026-08-03 and 2026-12-09/21
> runs preserved). Update this table — not resolution prose — from the CI `MAG-15 promotion`
> summary lines as eligible `main`/schedule runs accrue. Both engines remain exploratory
> (`continue-on-error: ${{ matrix.browser != 'chromium' }}`) under Item #15's promotion criteria.

### Settled-state count assertions

Cart count assertions are **settled-state assertions by design** (review R-08): the
header counter is refreshed by an asynchronous customer-data fetch that can remain stale
or empty after a cart mutation, particularly in Firefox. It is therefore an observability
signal, not a sound hard oracle. The `my cart should contain {int} item(s)` step logs that
cached counter as a **soft signal** (a stderr warning on mismatch, never a failure), then
navigates to the cart and sums the server-rendered line-item quantity inputs for its hard
assertion. This tests the Gherkin's total-item semantics against authoritative cart state
without hiding the product-side counter race — see `src/questions/CartTotalQuantity.ts`
and `src/step-definitions/cart.steps.ts` (backlog #15).

---

## 6. Execution Recipes

### Local developer loop

```bash
# Install exact locked dependencies (first time or after package-lock.json changes)
npm ci

# Run all Docker-free gates (tsc, policy/negative-control units, fail-closed audit:ci, counted dry-runs)
npm run verify

# Run the full active suite (pretest cleans docs/reports/ while preserving .gitkeep)
npm test

# Run the 7-scenario non-ordering subset (still mutates cart/shipping; needs disposable Docker store)
npm run test:smoke

# Run with visible browser for step-by-step debugging
HEADLESS=false npm test

# Filter by tag expression (do NOT pass a feature path alongside `--profile default`,
# because the default profile's `paths: ['features/**/*.feature']` glob overrides CLI paths)
npx cucumber-js --profile default --tags "not @deferred and @placesOrder"

# Clean stale local reports manually (preserves docs/reports/.gitkeep)
npm run clean:reports

# Generate Serenity BDD HTML report from last run's JSON artifacts
npm run test:report
```

### CI (the `e2e` workflow, as implemented)

What `.github/workflows/ci.yml` actually runs (no Magento secrets needed — the
pre-baked images carry the installed store and test credentials):

```bash
# Step 0: Derive GHCR_OWNER (lowercased github.repository_owner — R-06c) and run
# preflight guards (digest-pinned GHCR images + all-service loopback binding)
export GHCR_OWNER=gbrooks1970
node scripts/check-ghcr-images.mjs
node scripts/check-compose-loopback.mjs

# Step 1: Fast `audit` job (independent of Docker preflight)
npm ci
npm run verify

# Step 2: Pull digest-pinned pre-baked store images and start the stack (--wait)
docker compose -f docker-compose.yml -f docker-compose.ci.yml up -d --wait

# Step 3: Map loopback hostname `magento.test` (avoids WebKit Domain=localhost cookie drop),
# smoke-check, and warm up homepage, product pages and cart across two passes
curl -sf http://magento.test:8080/ -o /dev/null

# Step 4: Run the active suite (includes @placesOrder — the store is disposable)
BASE_URL=http://magento.test:8080 MAGENTO_ADMIN_USERNAME=admin MAGENTO_ADMIN_PASSWORD='Password123!' npm test

# Step 5: Verify exact 10 valid Serenity JSON documents, render HTML, and deploy to Pages (main only)
node scripts/check-serenity-reports.mjs
npm run test:report
```

Reindex/cache-flush steps are unnecessary at runtime: the baked image snapshots an
already-indexed store, and no test mutates catalogue data. The indexer/cache requirement
documented in §5 applies when *baking* the image (`bake.yml`), not when running the suite.

---

## 7. Open Improvements

The single authoritative ledger of maintenance items, candidates, and parked work
(including exploratory Firefox/WebKit promotion under Item #15) is maintained in
[`docs/backlog.md`](backlog.md) — consult that file rather than duplicating mutable
counts here.
