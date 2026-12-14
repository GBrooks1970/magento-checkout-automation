# Recommendations

[<- Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T1447Z.md) | [Next: Architecture Assessment ->](06_ARCHITECTURE_ASSESSMENT.md)

**Reviewer:** AI assistant (Antigravity Gemini 4)
**Date:** 2026-12-13T14:47Z
**Reviewed Commit:** `main` @ `fa88bb1`

---

## Recommended Refactors

- **Unify CI and local verification gates and extract testable verdict scripts (Risk 1; `MAG-MAINT-03`, `06`, `07`, `08`):** Run `npm run verify` (or explicit `tsc --noEmit` + counted dry-runs alongside `test:unit` and `audit:ci`) in the fast `audit` CI job; extract the GHCR preflight check, multi-port loopback check (verifying *all* published ports bind to `127.0.0.1`), and Serenity JSON guard into dependency-free scripts under `scripts/` with `node:test` negative controls; and gate `deploy-pages` on a `report-ready` output from the Chromium `test` job.
- **Fix cart synchronisation and strengthen weak UI oracles (Risks 2 & 3):** Replace `UpdateCartQuantity`'s stale pre-reload `CartPage.subtotal` wait with a real post-submit reload/response boundary; decouple `RemoveFromCart` from `emptyCartMessage` (waiting for the target row's removal instead) and move `WaitForCartPostHandler` into `src/interactions/`; validate numeric text on `CheckoutPage.orderNumber`, cart route/contents after payment decline, and boundary-safe currency-agnostic subtotal matching.
- **Harden `MagentoApiClient`, `AdoptSeededCart`, and Screenplay boundaries (Risk 4; `MAG-MAINT-04`):** Normalise `BASE_URL` trailing slashes, add `AbortSignal.timeout(...)` and hand-written runtime response guards to `MagentoApiClient`, wrap cart seeding in a Serenity Task (or `CallAnApi` activities) so `background.steps.ts` stays thin and Serenity reports narrate setup, and assert `{"ok": true}` inside `AdoptSeededCart`.
- **Clean local `docs/reports/` artefacts and isolate dry-runs (Risk 7):** Add a pre-run report cleaner for local `npm test` / `npm run test:smoke` and suppress `ArtifactArchiver` during `npm run verify` dry-runs so verification stops accumulating stale JSON files (1,712 files / 55.24 MB observed).
- **Tighten `browser.hooks.ts` lifecycle hygiene and config diagnostics (Risks 8 & 9):** Wrap `context.tracing.stop()` in `try/finally` before `context.close()`, authenticate via `MagentoApi.authenticate()` before launching Playwright in `BeforeAll`, escape CSS attribute quotes in `CartPage.ts`, remove the unused `isPresent` import in `checkout.steps.ts`, and enable `noUnusedLocals` in `tsconfig.json`.

---

## Next Steps

- **Step 1 - Owner triage and plan authorisation:** Review the five existing unauthorised candidates in [docs/backlog.md](docs/backlog.md) v19 (`MAG-MAINT-03`, `04`, `06`, `07`, `08`) together with the net-new findings in this review (CI `audit` job `tsc`/dry-run gap, multi-port loopback guard, `deploy-pages` guard output, `UpdateCartQuantity`/`RemoveFromCart` waits, `docs/reports/` cleanup, and doc drift), and decide whether to authorise a bounded maintenance slice or keep the repository resting.
- **Step 2 - Bounded documentation reconciliation PR (low-risk, high portfolio visibility):** Reconcile [README.md](README.md), [docs/qa-strategy.md](docs/qa-strategy.md), [docs/screenplay-guide.md](docs/screenplay-guide.md), [docs/architecture.md](docs/architecture.md), [src/README.md](src/README.md), [CHANGELOG.md](CHANGELOG.md), [docs/planning/README.md](docs/planning/README.md), [docs/planning/proposals/README.md](docs/planning/proposals/README.md), and [docs/dependency-audit-policy.md](docs/dependency-audit-policy.md) against [docs/backlog.md](docs/backlog.md) v19 and live code.
- **Step 3 - Pin CI Node LTS and sidecar container digests (Risk 5):** Add `.nvmrc` (explicit LTS major) for `actions/setup-node` so CI stops floating on `>=20`, and digest-pin the four sidecar images in [docker-compose.yml](docker-compose.yml) to match CODEX-09's immutability standard.
- **Step 4 - Reconcile portfolio registry and handover (cross-repo, outside this repo):** Once any chosen fixes land (or if resting is confirmed), refresh the `magento-checkout-automation` row in `portfolio-prompts/registry.yml` (currently citing Backlog v15 / handover v25) and issue an updated session handover covering December's `MAG-MAINT-05..08` state.

---

## Future Project Ideas

- **Coordinated toolchain modernisation wave:** Upgrade Serenity/JS (`3.43.2 -> 3.49.x`), Playwright (`1.60.0 -> 1.66.x`), Cucumber (`12.9.0 -> 13.x` once Serenity peer range admits it), and Node (`22`/`24` LTS) in one validated plan, removing the three `package.json` `overrides` and the `ubuntu-24.04` runner pin workaround.
- **Multi-item cart removal and out-of-stock / guest-session-expiry scenarios:** Once `RemoveFromCart` drops its hardcoded `emptyCartMessage` assumption, add a scenario removing one of two distinct items (proving partial cart updates and subtotal recalculation) and verify WebKit's cart-removal network trace under `TRACE=on-failure`.
- **Promote selected planning proposals (`0004` Accessibility smoke checks or `0007` Performance budget):** Adding an `@axe-core/playwright` check on storefront, cart, and checkout pages (proposal `0004`) would broaden quality-engineering signal without adding external runtime dependencies or flakiness.
- **Contract-level negative tests for `Portfolio_CartSeed` and `Portfolio_DeclinePayment`:** Add lightweight PHPUnit or HTTP-level contract tests verifying that both fixture modules remain inert (`404` / unavailable) when their config flags are `0`, proving the safety boundary asserted in ADR-0005 and ADR-0006.

---

## Recorded Unattended Questions for the Owner

Because this review ran unattended, the following design and governance decisions are recorded for owner judgement rather than assumed:

1. **Audit-gate outage policy (`MAG-MAINT-06`):** Should [scripts/audit-ci.mjs](scripts/audit-ci.mjs) keep its documented fail-open exit `0` after 3 inconclusive retries (with unit tests proving the warning and exit `0`), or switch to fail-closed exit `1` so transient npm registry outages require a workflow re-run rather than passing silently?
2. **Resting posture vs authorised maintenance slice:** [docs/backlog.md](docs/backlog.md) v19 currently lists five unauthorised candidates (`MAG-MAINT-07` MEDIUM plus four LOW). Should the repository remain resting with this review recorded, or should the owner authorise a bounded maintenance plan covering `MAG-MAINT-07` plus the net-new CI gate parity, cart synchronisation/oracle fixes, and documentation reconciliation?
3. **Node LTS pinning and coordinated toolchain upgrade:** Should CI adopt an explicit `.nvmrc` pin (e.g. Node `22` or `24` LTS) and schedule a coordinated Serenity/JS + Playwright + Cucumber upgrade to shed the three `overrides` and `ubuntu-24.04` runner pin, or keep the `3.43.2` / `1.60.0` / `12.9.0` baseline frozen?
4. **Firefox promotion tracker and WebKit status:** Firefox passed 12/12 in recent November and December `main` runs while `docs/qa-strategy.md`'s promotion tracker remains frozen at `2026-08-03` (`0/3`), and WebKit cannot achieve 0-recovery eligibility while `needsBootstrapReload('webkit')` is unconditionally `true`. Should the tracker be refreshed from recent `MAG-15 promotion` CI summaries, and should WebKit remain permanently parked as exploratory?

---

[<- Previous: Cross-Project Analysis](04_CROSS_PROJECT_ANALYSIS.md) | [Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T1447Z.md) | [Next: Architecture Assessment ->](06_ARCHITECTURE_ASSESSMENT.md)
