# Magento Checkout Automation — Backlog

> **26 December 2026 (`MAG-MAINT-09` / `XPS-01` Tranche 3 — COMPLETE).**
> Approved by Gary Brooks on `2026-12-23` (`M-1(a)`..`M-5(a)`), merged in
> [PR #80](https://github.com/GBrooks1970/magento-checkout-automation/pull/80) at `main@2ae5644`,
> and verified green on exact-head `main` (`e2e` run [`51967316180`](https://github.com/GBrooks1970/magento-checkout-automation/actions/runs/51967316180)
> incl. Dockerised Magento 2.4.8 Chromium E2E `12/12` and `deploy-pages`; live Serenity Reports
> HTTP `200`, `74,820` B at <https://gbrooks1970.github.io/magento-checkout-automation/>).
> Closed all five candidates (`MAG-MAINT-03`, `04`, `06`, `07`, `08`) and all nine findings from
> `Antigravity_Gemini_4_v1`, aligned Serenity/JS 3.50 + Playwright 1.66 + Cucumber 13 +
> Node 24 LTS (`.nvmrc`) (`0/0` audit), added weekly `.github/workflows/dependency-audit.yml`
> (`XPS-01` D6), digest-pinned all six Compose services and Dockerfiles, and reconciled all ten
> companion docs. Repository returns to resting with `0` open items and `0` unauthorised candidates;
> exploratory Firefox/WebKit posture under Item #15 preserved.

> **9 December 2026.** Maintenance is complete. The owner authorised the
> [audit repair](https://github.com/GBrooks1970/magento-checkout-automation/pull/75) first and the [workflow](https://github.com/GBrooks1970/magento-checkout-automation/pull/74) second. Both merges
> passed the required checks and published reports. The earlier hold is closed.
> The notices below preserve the history.

> **Two candidates added 2026-12-13.** MAG-MAINT-07 (MEDIUM) and MAG-MAINT-08 (LOW) come from P-15 batch 2 of the portfolio verdict-script survey. Neither is started or authorised, and the maintenance state below is unchanged.

> **One candidate added 2026-12-12.** MAG-MAINT-06 is a LOW candidate from the portfolio verdict-script survey (P-15). It is not started or authorised, and the maintenance state below is unchanged.

> **Two candidates added 2026-11-11.** MAG-MAINT-03 and MAG-MAINT-04 are LOW candidates from the portfolio test-strategy report. Neither is started or authorised, and the maintenance state below is unchanged.

> **Maintenance complete 2026-11-09.** MAG-MAINT-01 and MAG-MAINT-02 are resolved. WebKit is monitored as exploratory under Item #15.

> **Historical closure, superseded by the maintenance reopening above: PROJECT CLOSED 2026-08-03 (terminal handover v22 FINAL).** All backlog Items #1–#15 are
> resolved (0 outstanding) and both post-close review-derived worklist cycles are complete: CODEX
> review v1 (CODEX-01…CODEX-11) and `CLAUDE_Opus_4_8 v2` (SEC-01). The Extension 5 worklist is 0
> unchecked. Final `main` = `3f6e238`; required Chromium e2e green (run 30812016304); live Serenity
> report populated (12 tests, all four features) at
> <https://gbrooks1970.github.io/magento-checkout-automation/>; `npm audit` = 0. No successor session
> is expected — see session-notes **v22 (FINAL)**. The earlier "🏁 CLOSED 2026-06-19 … v16 FINAL"
> note below is superseded (two review cycles have run since).

> **🏁 CLOSED 2026-06-19, then REOPENED the same day for Item #12 — later work is now complete.** The
> project was formally closed (terminal handover **v16 FINAL**: all of #1–#11 done, both code-review
> cycles closed — first R-01…R-10 + extensions, second MAG-C01…C04) and then reopened on user
> decision to deliver **Item #12 (screenshots in the report)**, promoted from planning item 0001
> (ADR-0007). **On 2026-06-19 two further planning
> proposals were promoted into the backlog as committed work — Item #13 (trace/video on failure,
> from planning 0002) and Item #14 (cross-browser matrix, from planning 0003). Item #15 then closed
> the engine-portability gap exposed by that matrix. All Items #1–#15 are now resolved; Firefox and
> WebKit remain non-blocking until the operational promotion evidence recorded under Item #15 exists.**

**Version:** 21. `MAG-MAINT-09` (Tranche 3) merged in [PR #80](https://github.com/GBrooks1970/magento-checkout-automation/pull/80) (`main@2ae5644`, `e2e` `51967316180` PASS, live Pages HTTP `200`). All five maintenance candidates (`MAG-MAINT-03`, `04`, `06`, `07`, `08`) and all nine `Antigravity_Gemini_4_v1` review risks are closed (`0` open items, `0` unauthorised candidates, `0/0` audit); repository returns to resting.
**Last Updated:** 2026-12-26
**Based on:** Main `17eca7c` (with `MAG-MAINT-09` PR open for owner review).
Version 20 records `MAG-MAINT-09` (`XPS-01` Tranche 3) implementation against `main@17eca7c` and scheduled main run `50816307582` (`2026-12-21`).
Version 19 added MAG-MAINT-07 and MAG-MAINT-08 from P-15 batch 2.
Version 18 added MAG-MAINT-06 from the portfolio verdict-script survey.
Version 17 was based on main `8d48e2e` and the two verified integrations.
Version 16 held workflow PR 74 after the audit failure on the original lock at `61a0774`.
Version 15 recorded the two LOW candidates against main `d5fb1d4`, CI and Pages run
`42717430993` and the clean November audit.

## Current maintenance items

### MAG-MAINT-09 — XPS-01 Tranche 3 remediation, toolchain alignment, fail-closed gates and oracle hardening

  - **Status:** Implemented on unmerged PR (`maint/mag-maint-09-xps-01-tranche-3-remediation`,
    approved `2026-12-23` by Gary Brooks selecting `M-1(a)`..`M-5(a)`). Awaiting explicit owner
    merge and post-merge exact-main + Pages verification.
  - **Plan:** [MAG-MAINT-09 v1](implementation-plans/2026-12-23_mag-maint-09-xps-01-tranche-3-remediation.md).
  - **Scope delivered:** Coherent Serenity/JS 3.50.0 + Playwright 1.66.1 + Cucumber 13.3.0 +
    `@types/node@24.19.5` + `.nvmrc` (`24`) upgrade clearing `GHSA-rfgr-cjwv-66j6` to 0 prod / 0
    total vulnerabilities (`M-1(a)`, `M-2(a)`); weekly `.github/workflows/dependency-audit.yml`
    (`XPS-01` D6); verified 40-char Node 24 Action SHAs across all three workflows; digest pins on
    all six Compose images and both Dockerfiles (`M-4(a)`); resolution of `MAG-MAINT-03`, `04`,
    `06`, `07` and `08` with 57 passing `node:test` units covering all 11 mandatory failing
    negative controls; Screenplay/sync/oracle/lifecycle hardening (Risks 2, 3, 4, 8, 9); report
    hygiene (`SERENITY_ARCHIVE=off` + `scripts/clean-reports.mjs`, Risk 7); and full 10-document
    reconciliation (Risk 6). Preserves Item #15 non-blocking exploratory Firefox/WebKit posture.

### MAG-MAINT-05 — Repair the Cucumber dependency audit

  - **Resolved** on 9 December under [version 1](implementation-plans/2026-12-09_mag-maint-05-audit-repair.md#outcome).
  - **Failure** reproduced on unmodified main. The [PR 74 audit](https://github.com/GBrooks1970/magento-checkout-automation/actions/runs/48156477160)
    rejects a high severity minimatch advisory. Four moderate package entries
    also appeared. The policy includes test dependencies.
  - **Repair** updates only the scoped glob override and its resolved minimatch.
    The local audit returned zero findings. Both dry profiles preserved the
    same scenario and step selections. See the [audit policy](dependency-audit-policy.md).
  - **PR evidence** from [run 48328285943](https://github.com/GBrooks1970/magento-checkout-automation/actions/runs/48328285943)
    includes 12 passing Chromium scenarios and ten populated report files.
  - **Acceptance** passed on the final repair PR and [main](https://github.com/GBrooks1970/magento-checkout-automation/actions/runs/48332402863).
    The refreshed workflow and its [main run](https://github.com/GBrooks1970/magento-checkout-automation/actions/runs/48335539543) also passed.
    Both merges cleared the audit, passed 12 Chromium scenarios and produced
    ten populated Serenity files. Three live pages matched each deployment.
    See the [workflow outcome](implementation-plans/2026-12-08_lifecycle-p7-b2-workflow.md#outcome).
    MAG-MAINT-03 and MAG-MAINT-04 remain parked.

### MAG-MAINT-01: Restore dependency audit and E2E execution

**Priority:** HIGH (score 22: breakage 8 + impact 8 + maintenance 6).
**Status:** Resolved 2026-11-09: merged PR #68 and exact-main required CI/publication accepted.
**Phase boundary (2026-11-09):** The owner authorised Phase 2, including merges, exact-main acceptance, record reconciliation and safe primary synchronisation. See the [Phase 2 plan](implementation-plans/2026-11-09_mag-maint-01-phase-2.md). Stop before Phase 3 moderate dependency work or Phase 4 WebKit investigation.
**Provenance:** Owner's 2026-11-08 investigation/resolution request and main run
[40277606923](https://github.com/GBrooks1970/magento-checkout-automation/actions/runs/40277606923).

The 26 October run failed its audit job on five HIGH package findings. Chromium passed, while
WebKit failed as a non-blocking exploratory leg. Workflow `287633364` (`e2e`) was subsequently
reported as `disabled_inactivity`, so the active image-bake workflow's old green result was not
evidence of healthy E2E coverage.

Refresh the existing overrides to Axios **1.21.0** and brace-expansion **5.0.12**, with
follow-redirects **1.16.2** locked within Axios's supported range. Preserve the direct Serenity,
Playwright and Cucumber pins, Node contract, audit threshold, Chromium assertions and Docker pins.
Re-enable the workflow and validate the repair with required Chromium and audit CI.
See [implementation plan](implementation-plans/2026-11-08_mag-maint-01-ci-recovery.md).

**Update (2026-11-08):** Workflow reactivated. PR #68 code head `b93aa641c95c41355133a8a5a22c17ba8776975e` passed required audit and Chromium in run `42528342786`. The browser job is pinned to Ubuntu 24.04 after the moving latest image exposed a Playwright 1.60 incompatibility. See the [Phase 1 evidence](walkthroughs/2026-11-08_mag-maint-01-phase-1.md). The item remains open until Phase 2 acceptance.

**Update (2026-11-09):** PR #68 merged as `9b6dd5f07779bb0caf170b47072de23a86e2ff79`. Main run [42541336270](https://github.com/GBrooks1970/magento-checkout-automation/actions/runs/42541336270) passed audit, required Chromium (12/12), exploratory Firefox (12/12), and Pages deployment. Exploratory WebKit failed 12/12; no repair or promotion is claimed. Three live report pages returned HTTP 200 and matched that run's Pages artefact byte-for-byte. [Acceptance receipt](verification/2026-11-09-magento-phase-2/receipt.json). MAG-MAINT-01 is closed; MAG-MAINT-02 remains open.

**Acceptance:** zero HIGH/CRITICAL in a valid audit; `npm run verify` passes; E2E workflow active;
required Chromium and audit checks green on the PR; owner merges and the exact-main run passes.
Do not close this item from a PR-only success.

### MAG-MAINT-02: Review the remaining glob/minimatch advisories

**Priority:** MEDIUM (score 13: breakage 3 + impact 5 + maintenance 5).
**Status:** Resolved. PR #70 merged at `6882115`; full audit on merged main reported zero findings. Required CI and publication passed in run `42683170305`.
**Review by:** 2026-12-08, repository owner.

The repaired lockfile still reports three MODERATE package findings through
`@cucumber/cucumber@12.9.0 -> glob@13.0.6 -> minimatch@10.2.5`:
[glob cancellation bypass](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) and
[minimatch globparts amplification](https://github.com/advisories/GHSA-g3hv-75wg-m249).
`npm audit` proposes Cucumber **13.3.0**, a major change. This suite's feature globs are repository
controlled, but the dependency risk remains recorded under the existing moderate-finding policy.
No HIGH exception or audit-gate relaxation is introduced.

**Phase 3 update (2026-11-09):** Cucumber 12.9.0 now resolves glob 14.0.2 and minimatch 11.0.5 through a scoped override. Clean install and full audit reported zero findings. Typecheck, 20 unit tests and dry discovery (12 default, 7 smoke) passed. See the [Phase 3 plan](implementation-plans/2026-11-09_mag-maint-02-phase-3.md) and [audit evidence](verification/2026-11-09-magento-phase-3/audit-after.json).

**Acceptance:** select a compatible patched dependency path, validate the Serenity adapter and
single stdout formatter, run both dry profiles and the required live Chromium suite, and record
the resulting complete audit. Do not treat the current HIGH gate pass as a zero-vulnerability claim.

### MAG-MAINT-03: Assert scenario counts in the `verify` dry runs

**Priority:** LOW (score 7: breakage 2 + impact 3 + maintenance 2).
**Status:** Implemented in `MAG-MAINT-09` PR (`2026-12-26`, awaiting owner merge & exact-main acceptance): `config/expected-counts.json` + `scripts/verify-dry-runs.mjs` (`SERENITY_ARCHIVE=off`, `12` default / `7` smoke) + negative controls in `test/unit/verdict-scripts.test.ts` and `test/unit/report-hygiene.test.ts`.
**Provenance:** Portfolio test-strategy report, [section 6](https://github.com/GBrooks1970/test-automation-portfolio/blob/main/portfolio-docs/PORTFOLIO_TEST_STRATEGY_GREEN_HID_THE_TRUTH_2026-11-11.md#6-known-open-gaps).

`npm run verify` ends with `cucumber-js --profile default --dry-run && cucumber-js --profile smoke --dry-run`.
Each dry run passes on any number of discovered scenarios, including none, so a tag or path change
that drops scenarios leaves `verify` green. CI already counts the live default run through
`SERENITY_EXPECTED_SCENARIOS` (MAG-C09). The gap is local `verify` and the smoke profile, whose
expected count is asserted nowhere. The Phase 3 record gives the current counts: 12 default, 7 smoke.

Proposed: run each dry run through a small script that reads the discovered count and fails on a
mismatch, as `orangehrm-pim-automation` does. Keep the single stdout formatter rule.

**Acceptance:** `verify` fails when either profile's count differs from the expected value; a test or
recorded negative control shows that failure with a deliberately wrong count; the expected dry-run
counts live in one place and their relation to `SERENITY_EXPECTED_SCENARIOS` is documented; required
audit and Chromium checks are green on the PR and on exact main.

### MAG-MAINT-04: Check API response shapes in `MagentoApiClient`

**Priority:** LOW (score 9: breakage 2 + impact 4 + maintenance 3).
**Status:** Implemented in `MAG-MAINT-09` PR (`2026-12-26`, awaiting owner merge & exact-main acceptance): hand-written runtime guards in `src/api/magento-response-guards.ts` + `AbortSignal.timeout` in `src/api/MagentoApiClient.ts` + negative controls in `test/unit/magento-api-guards.test.ts` (zero new dependencies).
**Provenance:** Portfolio test-strategy report, [section 6](https://github.com/GBrooks1970/test-automation-portfolio/blob/main/portfolio-docs/PORTFOLIO_TEST_STRATEGY_GREEN_HID_THE_TRUTH_2026-11-11.md#6-known-open-gaps).

`src/api/MagentoApiClient.ts` casts three responses without checking them: the admin token
(`as string`, line 99), the product search (`as ProductSearchResult`, line 130) and the masked quote id
(`as string`, line 148), as read on 2026-11-11. The casts are compile-time only, so an unexpected body
flows on under the wrong type. The likely result is a later failure far from its cause; a false
green is possible only where a caller never uses the value. The store image is digest-pinned, so
drift is unlikely, which is why this scores LOW.

Proposed: a runtime guard at each of the three boundaries that throws an error naming the endpoint
and the shape received. Prefer hand-written type guards to a new dependency; settle that in the plan.

**Acceptance:** each of the three responses is validated before use; unit tests feed each a malformed
body and expect the named error; no new dependency without a recorded decision; full audit stays at
zero findings; `npm run verify` and the required Chromium check are green on the PR and on exact main.

### MAG-MAINT-06: Decide how the audit gate treats an unusable report

**Priority:** LOW (score 6: breakage 2 + impact 2 + maintenance 2).
**Status:** Implemented in `MAG-MAINT-09` PR (`2026-12-26`, awaiting owner merge & exact-main acceptance): owner selected `M-3(a)` fail-closed (exit `1` after 3 inconclusive retries) in `scripts/audit-ci.mjs`, documented in `docs/dependency-audit-policy.md`, with negative controls in `test/unit/audit-ci.test.ts`.
**Provenance:** Portfolio verdict-script survey (P-15), [section 2.1](https://github.com/GBrooks1970/test-automation-portfolio/blob/main/portfolio-docs/PORTFOLIO_VERDICT_SCRIPT_NEGATIVE_CONTROLS_SURVEY_2026-12-12.md#21-gates-found-to-pass-on-empty-or-missing-input), read at main `aee8856`.

`scripts/audit-ci.mjs` (`npm run audit:ci`, the CI "Dependency audit gate") passes when `npm audit --json`
gives no usable report after its retries. Its header says this is deliberate: an unreachable advisory
database is not taken as proof of a vulnerable dependency, so it warns and exits 0. The result is that
the gate can be green without having read any advisories, and no test shows any of its outcomes.

Proposed, for the owner to choose: either keep the outage pass, record the decision and add a test that
the warning is printed; or fail after the retries and let a re-run clear a genuine outage. In both
cases, add tests that feed the parser an empty string, non-JSON and a report with one high advisory.

**Acceptance:** the chosen behaviour is recorded; a test feeds the gate an empty and an unparseable
report and shows the chosen outcome, and a test shows one high advisory fails; required audit and
Chromium checks are green on the PR and on exact main.

### MAG-MAINT-07: Prove the image and report-count guards fail on bad input

**Priority:** MEDIUM (score 10: breakage 4 + impact 4 + maintenance 2).
**Status:** Implemented in `MAG-MAINT-09` PR (`2026-12-26`, awaiting owner merge & exact-main acceptance): extracted `scripts/check-ghcr-images.mjs` and `scripts/check-serenity-reports.mjs` called by `.github/workflows/ci.yml`, with negative controls in `test/unit/verdict-scripts.test.ts`.
**Provenance:** Portfolio verdict-script survey (P-15), read at `aee8856` and re-checked at `c94a664`, routed under the owner-approved [batch 2 plan](https://github.com/GBrooks1970/test-automation-portfolio/blob/main/docs/implementation-plans/2026-12-12_p15-phase1-batch2-sort-remaining-rows.md).

Two inline CI steps decide whether the end-to-end evidence is real, and neither has ever been run against bad input:

- **"Guard — Serenity JSON must evidence the expected scenario count" (MAG-C09).** It exits 1 when there is no non-empty JSON or the count differs from the expected scenarios, and it also gates render and deploy. This guard exists because the published report was an empty shell from go-live. Its empty, missing and short cases are coded but never exercised.
- **"Check whether pre-baked GHCR images exist".** It exits 1 unless there are exactly two digest-pinned `ghcr` references, and its output can skip the test job. A wrong answer here could leave the run green without running the tests.

Suggested: move each step's logic into a small script, keep the workflow calling it, and add tests that feed it an empty folder, a missing folder, a short count and a malformed reference.

**Acceptance:** each guard fails on each bad input in a test; required checks are green on the PR and on exact main.

### MAG-MAINT-08: Test the loopback-binding assertion

**Priority:** LOW (score 4: breakage 1 + impact 2 + maintenance 1).
**Status:** Implemented in `MAG-MAINT-09` PR (`2026-12-26`, awaiting owner merge & exact-main acceptance): extracted `scripts/check-compose-loopback.mjs` verifying every published port across all Compose services binds `host_ip: 127.0.0.1`, called by `ci.yml`, with negative controls in `test/unit/verdict-scripts.test.ts`.
**Provenance:** As MAG-MAINT-07.

The CI step "Assert the storefront binds to loopback only" greps the rendered compose configuration for `host_ip: 127.0.0.1` and exits 1 if it is absent. Nothing proves it fails on a configuration without it. Suggested: a test that renders a configuration with the binding removed and expects failure.

The survey's other Magento rows (the store warm-up and the four image-bake steps) were closed by owner decision as environment checks, not verdicts on evidence.

### Monitor-only: exploratory WebKit

On 9 December WebKit passed 9/12 after the repair and 11/12 after the
workflow merge. The earlier navigation and quantity failures did not recur.
The last run timed out waiting for the empty-cart message after clicking
Delete. November also had a cart removal timeout. The cause remains open.
Keep monitoring under Item #15. Both runs passed all 12 cases in Firefox.

Phase 4 PR #71 merged at `d5fb1d4`. Main run [42717430993](https://github.com/GBrooks1970/magento-checkout-automation/actions/runs/42717430993) passed audit, Chromium, Firefox and Pages. WebKit improved from 0/12 to 11/12, with one cart removal timeout and 11 recovery events. It remains exploratory under Item #15. Further stability work is parked and may be reopened if sustained browser coverage becomes a requirement.

---

> **Update (2026-08-03) — Extension 5 review cycle closed (SEC-01 + CODEX-02…CODEX-10).** The
> `CLAUDE_Opus_4_8 v2` triage (net-new **SEC-01**) plus the carried **CODEX-02…CODEX-10** are all
> merged to `main` (`6ba3984`). This session landed the final three: **CODEX-08** (all 9 workflow
> `uses:` pinned to full commit SHAs, PR #59), **CODEX-09** (GHCR store images digest-pinned in
> `docker-compose.ci.yml`, bake emits the pins + fails if absent, preflight asserts `@sha256:`,
> PR #60 — required Chromium gate green on the digest-pinned pull), and **CODEX-10** (architecture
> v3 / screenplay v3 docs reconciliation; the FF/WebKit promotion counter made observable via the
> new promotion-tracker table in `qa-strategy.md` and a `MAG-15 promotion` CI run-summary line;
> PR #61). No Item #1–#15 status changed — these are supply-chain/documentation controls layered on
> the already-complete backlog. `npm audit` = 0. See session notes **v21**.

> **Reconciliation (2026-07-30):** No status change — this file's authoritative state has read
> **0 outstanding / all Items #1–#15 resolved** since the 2026-07-19 update below and the Risk
> Summary. The single inconsistency was the older **2026-06-22** update block, which still read
> "#13/#14 remain the only outstanding items, READY TO START" and is now explicitly marked
> superseded (they were delivered by PR #37 on 2026-07-17 — see their `✅ Resolved` entries). The
> live `portfolio-prompts/registry.yml` (magento row = `resting`, handover v20, "#1..#15
> delivered") and `README.md` are already consistent; the plugin-cache copy of the registry lags
> the source repo, which is a library-versioning artefact, not a magento drift.

> **Update (2026-06-22) — ⚠️ SUPERSEDED 2026-07-17 (historical; do not read as current status):**
> Items #13 and #14 were delivered by PR #37 (`167be92`, merged 2026-07-17) and are ✅ Resolved —
> see the 2026-07-19 update below and their entries. The dated text is retained for the record.
> Verified the source of truth against live `main` (`10f2c66`, PR #33,
> CI run `27845450443` green). No status change since v4 — Items #13 (trace/video on failure) and
> #14 (cross-browser matrix) ~~remain the only outstanding items, both **READY TO START**~~. The
> planning proposals were surfaced into `docs/planning/proposals/` (one file per proposal,
> PR #33), and the #13/#14 provenance links here already point at those files. Handover **v18**
> written this session supersedes the stale **v17** (whose §7 predated the #13/#14 promotion and
> still read "all 12 items complete").

> **Update (2026-07-17) — accepted risk: 5 moderate `npm audit` findings pending MAG-C11.**
> `npm audit fix` was run (worklist item MAG-C05) and cleared the one HIGH finding (`form-data`
> CRLF injection, GHSA-hmw2-7cc7-3qxx, fixed non-breaking by bumping `form-data` 4.0.5 → 4.0.6 in
> `package-lock.json` only). Five MODERATE findings remain, all rooted in `@cucumber/cucumber`
> 11.3.0's bundled `uuid` dependency (GHSA-w5hq-g745-h8pq) via `@cucumber/gherkin`,
> `@cucumber/gherkin-utils` and `@cucumber/messages`; the only fix `npm audit` offers is
> `@cucumber/cucumber@12.9.0`, a semver-major bump. This is accepted as a known, tracked risk
> (devDependency only, no production/runtime exposure) rather than actioned now — the major bump
> is scheduled as **MAG-C11**, deliberately ordered last in the worklist so it lands on a stable
> base with the strengthened CI Serenity-JSON guard (MAG-C09) already in place to catch any
> formatter/profile regression. `npm audit` on this branch: 0 high/critical, 5 moderate (documented
> here).

> **Resolution (2026-07-17) — MAG-C11 closes the accepted risk above.** `@cucumber/cucumber` bumped
> 11.3.0 → **12.9.0** (the same version `npm audit fix --force` proposed). `npm audit` on this
> branch now reports **0 vulnerabilities** (high/critical/moderate all clear) — the 5 moderate
> `uuid`-via-`@cucumber/gherkin*` findings recorded above are fully resolved, not merely
> re-accepted. `@serenity-js/cucumber@3.43.2`'s `peerDependencies` already list
> `"@cucumber/cucumber": "^7.3.2 || ^8.5.0 || ^9.1.0 || ^10.0.0 || ^11.0.0 || ^12.0.0"`, so no
> Serenity package bump was required. The `@cucumber/cucumber` CHANGELOG (11.3.0 → 12.9.0) was
> reviewed for formatter/profile API changes: 12.0.0 removed Node 18/23 support (already covered by
> MAG-C08's `>=20` floor) and redesigned the *built-in* HTML formatter header (not used by this
> project); no entry in that range changes the custom-formatter/stdout-formatter-selection
> mechanism this project's single-stdout-formatter constraint (PR #19) depends on. `cucumber.js`'s
> `format: ['@serenity-js/cucumber']` array is unchanged. Local evidence (no live Magento store
> available — see session-notes v18 durable lessons): `npx tsc --noEmit` clean;
> `--profile default --dry-run` (12/12) and `--profile smoke --dry-run` (7/7) both resolve step
> bindings cleanly under v12; a real (non-dry) `npx cucumber-js --profile smoke` run confirms the
> v12 runtime, the `BeforeAll` hook chain and the `@serenity-js/cucumber` formatter all load and
> execute correctly — it fails only at `MagentoApi.authenticate()` with `ECONNREFUSED` (no store
> running), with no formatter/plugin-loading error anywhere in the stack trace. Live-store
> confirmation of smoke 7/7 and default 12/12 green with the MAG-C09 scenario-count guard reporting
> 12 is CI-only; see worklist item MAG-C11 / PR #37 for that result.

> **Update (2026-07-19) — post-PR #37 documentation drift reconciled (TRIAGE-01, code review v2
> Risk 1).** PR #37 (merged 2026-07-17, `167be92`) delivered Items #13 and #14 plus the
> MAG-C05..C11 worklist, but this file's own Status fields and Summary table were never flipped to
> match — both items' headings already read "✅ Resolved 2026-07-17" while their `Status:` fields
> still said "READY TO START" and the Summary table still counted 2 outstanding. Bumped to v5:
> both items' `Status:` fields now read DONE, the Summary table reads 0 outstanding, `README.md`'s
> Status section is refreshed to match (see the README diff in this same PR), `CHANGELOG.md` gains
> entries for the 2026-07-17 wave (Cucumber 11→12, engines floor, scenario-count guard, trace/video
> capture, cross-browser matrix), and the missing PR #37 implementation log now exists at
> `docs/implementation-logs/2026-07-17_mag-c-fixes-and-items-13-14.md`. Cross-repo follow-on (not
> actioned here): `portfolio-prompts/registry.yml`'s row notes still describe #13/#14 as open —
> flagged for a portfolio-prompts-side update, outside this repo's worklist.

> **Update (2026-07-19) — CI-cost policy decided; Firefox/WebKit moved to schedule/main-only
> (TRIAGE-03, review v2 Risk 3 + Risk 6 item 2).** Item #14's matrix ran all three engines on every
> push, tripling CI minutes on every PR for two legs already known to be red (documented drift,
> see Item #14's Resolution). **Decision (owner, 2026-07-19): schedule-only/main-only, not
> accepted-red-on-every-push.** `.github/workflows/ci.yml` gained a weekly `schedule` trigger
> (Monday 06:00 UTC); the `test` job's `if:` now runs Firefox/WebKit only when
> `github.event_name == 'schedule'` or `github.ref == 'refs/heads/main'` — Chromium is unaffected
> and still runs (and is still required) on every push and PR. Raised **Item #15** to track the
> actual engine-aware wait tuning this decision does not itself deliver, with explicit
> promotion-to-required criteria (see Item #15).

> **Resolution (2026-07-20) — Item #15 engine portability.** A live Dockerised Magento 2.4.8
> baseline reproduced the drift: Chromium 12/12 green; Firefox 9/12 (cart/customer-data and
> add-to-cart visibility timeouts); WebKit 6/12 (checkout state-selector visibility timeouts).
> The investigation showed that longer ceilings alone did not fix WebKit. Serenity's visibility
> check is viewport/occlusion-aware, so Firefox's success banner and WebKit's dependent state
> selector could be present but below the viewport; both flows now scroll before asserting
> visibility. Firefox's asynchronous header counter could remain empty despite correct server cart
> state, so it is retained as a soft signal while the hard assertion sums authoritative cart-row
> quantities. Finally, Firefox/WebKit sometimes fail to complete the cart-to-checkout transition,
> and WebKit can reach checkout with a permanently stuck first Knockout bootstrap. Those exploratory
> legs use explicit, stderr-visible `[MAG-15 ... recovery]` fallbacks; Chromium never recovers and
> still fails strictly. Final full-suite evidence: Chromium **12/12** in 2m55s, Firefox **12/12** in
> 4m11s, WebKit **12/12** in 3m20s. Firefox/WebKit remain non-blocking: promote one engine at a time
> only after **three consecutive eligible weekly/main CI runs** are 12/12 green with **zero MAG-15
> recovery messages**, meaning its fallback has first been removed or proved unnecessary.

> **Security follow-up (2026-07-20).** Final validation found three newly reported MODERATE Axios
> advisories through `@serenity-js/rest`/`@serenity-js/serenity-bdd` 3.43.2's exact Axios 1.16.0
> dependency. Moving the coherent Serenity stack to 3.44.1 would also require Node 22.12+ and
> Playwright 1.61.1, conflicting with the repository's Node 20 CI contract. A root npm override now
> selects Axios **1.18.1** for both Serenity consumers while leaving the validated framework stack
> unchanged. Evidence after the override: `npm audit` **0 vulnerabilities**, `npm run verify` clean
> (default 12/12 and smoke 7/7 dry), and Chromium full live suite **12/12** in 2m53s.

Tracks all outstanding work needed to reach a reviewer-ready portfolio state. Items are ordered by
priority score. The portfolio credibility checklist at the bottom tracks headline deliverables.

**Priority Scoring System:**
- **Score = Breakage Probability (0–10) + Portfolio Impact (0–10) + Maintenance Burden (0–10)**
- **HIGH (20–30):** Blocking — immediate action required
- **MEDIUM (10–19):** Important — schedule within current phase
- **LOW (0–9):** Desirable — schedule when capacity allows

---

## Outstanding Items

### HIGH Priority (Score: 20–30)

#### Item #1: Resolve live test target — Score: 27

**Priority Score:** Breakage Probability (10) + Portfolio Impact (10) + Maintenance Burden (7) = **27 points**
**Impact:** No scenario can run. The entire suite is untested against a real Magento instance.
**Effort:** 4–8 hours (Docker route) or 1–2 hours (public sandbox, if one becomes available)
**Status:** ✅ DONE 2026-06-09 (store green 2026-06-03; full-suite CI confirmation via Item #2, 2026-06-09) — see the dated Update notes below and Success Criteria evidence
**Area:** Infrastructure / CI

**Problem:**
The default `BASE_URL` (`https://magento.softwaretestingboard.com`) returns an SSL error 526 as of
2026-06-02. No replacement public sandbox has been identified. The suite is structurally complete
and TypeScript-clean but has never executed against a live Magento store.

**Resolution Strategy:**

*Recommended route — Dockerised Magento:*
1. Source a pre-built Magento 2 Open Source Docker image with Luma sample data
2. Complete `docker-compose.yml` with service definitions, health checks, and port mapping
3. Complete `.github/workflows/ci.yml` with startup sequence: `indexer:reindex` + `cache:flush` before test run
4. Set `BASE_URL=http://localhost:8080` (or mapped port) in CI environment
5. Configure a test payment method (enables Item #2)
6. Verify all 9+ active scenarios pass; publish run report

*Fallback route — alternative public sandbox:*
1. Identify a stable, publicly accessible Magento Luma store (check Magebit, Mageplaza demos)
2. Verify guest checkout is enabled and sample products are present
3. Set `BASE_URL` to the confirmed URL

**Success Criteria:**
- [x] `npm test` completes with all active scenarios passing — full suite 12/12 scenarios, 94/94
  steps green in CI, 2026-06-09 (Item #2's resolution); the read-only subset was already green
  7/7, 43/43 steps against the Docker store on 2026-06-03 (Item #10's resolution)
- [x] CI run produces a green badge on the GitHub repo — live since 2026-06-08 (Item #4's
  resolution: "green badge on `main`; Serenity report published to GitHub Pages")
- [x] `BASE_URL` documented in README run-instructions — Item #7's resolution (2026-06-02) records
  the README "Running the suite" section replaced with the confirmed `BASE_URL` values and run
  commands for both the live-smoke and Docker full-suite paths

**Update (2026-06-02, Session v4 follow-up) — Docker route researched, scaffolding authored:**
The "pin a known-good image and go" framing was **wrong**. There is no official pull-and-run Magento
image with Luma sample data; a working store is *installed* at run time. Grounded in Mark Shust's
docker-magento v53.0.0 (the maintained reference config):
- `docker-compose.yml` rewritten from skeleton to a **pinned, healthchecked** infra stack — nginx
  `markoshust/magento-nginx:1.28-0`, php `markoshust/magento-php:8.4-fpm-2`, `mariadb:11.4`,
  `valkey/valkey:8.1-alpine`, `markoshust/magento-opensearch:3-0`, `markoshust/magento-rabbitmq:4.2-0`;
  storefront on `:8080`. Dev-only services (Xdebug/Mailcatcher/Blackfire) and host SSH/Composer mounts dropped.
- **`docs/docker-magento-setup.md`** authored — the full bring-up runbook (Composer auth → create-project
  with samples → `setup:install` → `sampledata:deploy` → reindex → cache flush → `npm test`).
- `.github/workflows/ci.yml` reconciled to the real service names (`phpfpm`, not `magento`) + auth-keys secrets.

**Two facts that resize this item:** (1) it **requires Adobe Commerce Marketplace auth keys** (free account;
real secret, local + CI) — a hard dependency the old notes missed; (2) a from-scratch install is **~30 min**
and needs **≥6 GB RAM** on Docker. Revised effort: **6–10 hrs**, not 4–8.

**Update (2026-06-03) — VALIDATED end-to-end; store stands up green.** With Marketplace keys supplied, the
runbook sequence brought up a working store: **Magento 2.4.8, 2040 Luma products, HTTP 200 on
`http://localhost:8080`**, reindexed and cached. Four first-bring-up snags were found and resolved (all now
captured in `docs/docker-magento-setup.md`): (1) Git-Bash MSYS path mangling of `/var/www/html` →
`MSYS_NO_PATHCONV=1`; (2) `sampledata:deploy` 401 — its child composer needs a **project-root** `auth.json`,
not just the global one; (3) the upstream nginx redirects `:8000`→HTTPS — **solved in-repo** via a committed
`docker/nginx/default.conf` serving plain HTTP on `:8080`; (4) a manual install ships only `nginx.conf.sample`
— copy to `nginx.conf` + reload. Also corrected the version pin to **2.4.8** (2.4.7 fails the PHP-8.4 platform
check). Remaining for full closure: flesh out `ci.yml`'s install step + CI auth-key secrets, and the
test-isolation defect below (now in #10). Infra (compose nginx mount, vhost, gitignored auth.json) committed.

**Update (2026-06-02):** A read-only smoke test was run against the **Magebit** public demo
(`https://magento2-demo.magebit.com`, Luma sample data) to de-risk ahead of Docker — see
`docs/implementation-logs/2026-06-02_live-smoke-test.md`. The `mageplaza.com` demo returned HTTP 403
and was discarded. The smoke test validated the live target and the core methodology (one scenario
passed end-to-end) but surfaced two new blockers, Items #8 and #9 below, which gate any green run
regardless of target. Docker remains the route for checkout/API/payment work.

**Update (2026-06-06) — cold-bring-up quick win applied.** Raised the OpenSearch healthcheck
`start_period` `5s`→`60s` in `docker-compose.yml`. OpenSearch boots in ~50s, longer than
`retries × interval` (6 × 5s = 30s), so the first cold `compose up` aborted with "opensearch is
unhealthy" and `phpfpm`/`app` never started — the double-`compose up` documented in session-notes v6
§3. With the generous `start_period` a **single** cold `compose up` now reaches all-healthy +
storefront HTTP 200. Validated 2026-06-06: smoke 7/7 (43/43), `@placesOrder` 4/4 (40/40), `tsc` clean.

---

#### Item #8: Fix browser-lifecycle defect in Cucumber hooks — Score: 26

**Priority Score:** Breakage Probability (10) + Portfolio Impact (10) + Maintenance Burden (6) = **26 points**
**Impact:** Blocks every multi-scenario run, and therefore any green CI badge — on Docker or anywhere.
Discovered by the 2026-06-02 live smoke test.
**Effort:** 30 minutes
**Status:** ✅ DONE (2026-06-02)
**Area:** Implementation / Infrastructure

**Problem:**
`src/hooks/browser.hooks.ts` launched a fresh browser in `Before` and closed it in `After`. Only the
first scenario per process passed; every subsequent scenario failed at its first navigation with
`browserContext.newPage: Target page, context or browser has been closed`. The reused actor stayed bound
to the closed browser. This was a lifecycle bug, not a selector/assertion failure (see smoke-test log §3.2).

**Resolution Strategy:**
1. Move the browser launch to `BeforeAll`, keep `engage(Cast.where(...))` in `Before`, close in `AfterAll`
2. Rely on Serenity/JS to manage a fresh browser context per scenario
3. Re-run the read-only subset against Magebit; confirm the lifecycle error is gone

**Success Criteria:**
- [x] Multi-scenario runs no longer fail with "browser has been closed" — every scenario reaches the storefront
- [x] `npx tsc --noEmit` stays clean

**Outcome:** Fixed in `src/hooks/browser.hooks.ts` (launch once in `BeforeAll`, `engage` per `Before`,
close in `AfterAll`), with a comment warning against reverting. Confirmed by re-run: all 7 read-only
scenarios now navigate successfully; remaining failures are genuine selector/timeout drift (Item #10).

---

#### Item #9: Tag order-placing scenarios and add a smoke profile — Score: 20

**Priority Score:** Breakage Probability (6) + Portfolio Impact (7) + Maintenance Burden (7) = **20 points**
**Impact:** CLI path/line filters do not reliably scope this project (the auto-loaded `default` profile's
`paths` glob always wins), so there is currently no safe way to exclude order-placing scenarios when
running against a shared/non-resettable store. Discovered by the 2026-06-02 live smoke test (§3.3).
**Effort:** 30–45 minutes
**Status:** ✅ DONE (2026-06-02)
**Area:** Test infrastructure / CI

**Problem:**
Against `magento2-demo.magebit.com`, neither positional paths nor `feature:line` arguments restricted the
run — the full suite executed. Once Item #8 was fixed, an unscoped run would place real orders on a shared
demo via the `guest-checkout` happy path and quantity outline.

**Resolution Strategy:**
1. Tag order-placing scenarios in `guest-checkout.feature` (e.g. `@placesOrder`)
2. Filter via tags, which combine reliably with the profile: `--tags "not @deferred and not @placesOrder"`
3. Add a dedicated `smoke` profile in `cucumber.js` for the read-only subset

**Success Criteria:**
- [x] A profile runs only the read-only subset, verified to exclude all order-placing scenarios
- [x] `cucumber.js` carries a `smoke` profile

**Outcome:** `@placesOrder` added to the two order-placing scenarios in `guest-checkout.feature`; a `smoke`
profile (`tags: 'not @deferred and not @placesOrder'`) added to `cucumber.js`. Verified: `npx cucumber-js
--profile smoke` runs exactly 7 read-only scenarios and no order-placing ones. Safe to run against shared stores.

---

#### Item #10: Harden live-run selectors and step timeouts — Score: 18

**Priority Score:** Breakage Probability (8) + Portfolio Impact (5) + Maintenance Burden (5) = **18 points**
**Impact:** With the lifecycle bug fixed, the read-only smoke run surfaced genuine selector/behaviour drift
against live Luma. These must be resolved for a reliable pass; best finished against the clean Docker instance.
Discovered by the 2026-06-02 live smoke test re-run (§7).
**Effort:** 1–2 hours (some items only confirmable on a clean store)
**Status:** 🟡 CODE FIXES DONE & validated 2026-06-02; remaining validation confirmed Docker-gated (Item #1)
**Area:** Implementation

**Problem / findings:**
1. `ProceedToCheckout` selector `button.action.primary.checkout` matches **two** elements on live Luma
   (mini-cart `#top-cart-btn-checkout` and the cart-page `[data-role="proceed-to-checkout"]`) → Playwright
   strict-mode violation. Needs a single unambiguous locator.
2. Several steps hit Cucumber's default **5000 ms** timeout against live network + KO.js re-renders. Raise
   via `setDefaultTimeout` (and/or scope Serenity interaction timeouts) for live/CI runs.
3. Cart-count/subtotal assertions are unreliable on the shared Magebit demo (observed cart count "8" where
   "1" expected — contaminated shared state). Confirms these assertions need the clean, resettable Docker store.

**Resolution Strategy:**
1. Tighten the `ProceedToCheckout` / `CartPage` checkout locator to a single element
2. Add `setDefaultTimeout` (e.g. 15–30 s) and review per-interaction waits
3. Re-validate count/subtotal assertions on the Docker instance (Item #1), not the shared demo

**Success Criteria:**
- [x] `ProceedToCheckout` resolves to exactly one element on Luma — strict-mode violation gone, click executes
- [x] No spurious 5 s step timeouts — Cucumber step ceiling raised to 30 s; KO.js checkout-render wait raised to 20 s
- [x] Cart-count and subtotal scenarios pass on the clean Docker store — **DONE; full read-only smoke suite green**

**RESOLVED (2026-06-03): the read-only smoke suite is fully green — 7/7 scenarios, 43/43 steps — against the
Dockerised Magento 2.4.8 store** (`BASE_URL=http://localhost:8080 npm run test:smoke`). The two
checkout-validation scenarios were reconciled with the version's real behaviour: invalid-email asserts the
email field's stable `aria-invalid="true"` attribute (visibility checks are unreliable — the post-submit
Knockout.js `blockLoader` overlays the field and Serenity's `isVisible()` is occlusion-aware); missing-details
asserts only non-advancement (Magento surfaces no message there). Final fix in commit `9f322b4`.

**Update (2026-06-03) — ran on the clean Docker store (Item #1); the "contamination" theory was WRONG.**
The v3/v4 notes attributed the cart count "8" to shared-demo contamination. On the **pristine, single-user
Docker store** the same happens: adding 1 item reads 3, then 8 across the run. Two genuine defects, both
previously masked:
1. **Test-isolation bug (dominant).** Guest-cart state **leaks across scenarios** — the run reuses one
   browser session, so carts accumulate (sc2 expected 2 got 3 = 1 leftover + 2; sc7 expected 1 got 8). The
   hooks comment claims Serenity gives each scenario a fresh context; empirically it does not with this
   `BrowseTheWebWithPlaywright.using(browser)` wiring. Fix: a fresh browser context per scenario, or clear
   cart/cookies/localStorage per scenario. `CartItemCount` reads `span.counter-number` (the mini-cart total),
   which faithfully reflects the leaked cart — the selector is fine; the isolation is not.
2. **`AddToCart` success-message wait too short.** `Wait.until(StorefrontPage.successMessage, isVisible())`
   uses Serenity's **5 s default**, NOT the 30 s Cucumber `setDefaultTimeout` (which only bounds step length).
   Scenario 1's cold first add exceeded 5 s. Fix: `Wait.upTo(Duration.ofSeconds(15)).until(...)`.

Both must be fixed for a green run. This is the headline value of the Docker target: it exposed a real
test-isolation defect the shared demo had hidden.

**Update (2026-06-03, cont.) — isolation fixed; smoke at 42/44 steps (5/7 scenarios green).** After the
isolation + add-to-cart-wait fix, the remaining failures were genuine Luma 2.4.8 selector/behaviour drift,
now mostly resolved:
- ✅ Cart subtotal selector `.cart-totals .subtotal .price` → `.totals.sub .price`; the subtotal step now
  navigates to the cart page first (some scenarios asserted it without viewing the cart).
- ✅ Cart-row selectors: scope by the product *photo* link `a[title="..."]` (the name link has no title);
  the delete link lives in a sibling `tr.item-actions`, so scope to `tbody.cart.item:has(...)`.
- ✅ Cart-quantity count: the header counter shows distinct-item count until `checkout/cart_link/use_qty=1`
  (now set in the bring-up). Count assertions also poll (`Wait.until`) to ride out the async customer-data
  refresh after a cart-update reload.
- ✅ "Should not advance to payment": assert the payment section is not visible (robust) instead of the
  email field staying visible (the post-submit loader transiently hides it).

**Two scenarios still red — checkout validation messages (need a decision, not just a selector):**
1. **Reject checkout with an invalid email** — Magento *does* validate (`#customer-email` gets
   `aria-invalid="true"` + class `mage-error`, stable; a `div.mage-error` renders), but asserting the
   transient `div.mage-error` is flaky under the KO.js re-render, and Serenity's `:visible` pseudo
   misbehaves. A robust fix: assert `CheckoutPage.emailFieldInvalid` (`#customer-email.mage-error`) — the
   stable signal — added but not yet wired into the shared step.
2. **Reject checkout with missing shipping details** — clicking "Next" with only an email and an empty
   address surfaces **no validation message at all** (no `div.mage-error`, no `aria-invalid`); Magento
   simply declines to advance. The scenario's "I should see a validation message" expectation does not
   match this Magento version. Options: change the scenario (assert non-advancement only, which already
   passes), make `incomplete()` trigger real field validation (e.g. submit a touched-then-emptied field),
   or drop the message assertion for this case. **Spec decision required.**

**Outcome (2026-06-02):** Code fixes applied and validated against the Magebit demo as far as the shared
store allows:
- `CartPage.proceedToCheckoutButton` → `button[data-role="proceed-to-checkout"]` (was the ambiguous
  `button.action.primary.checkout`). Confirmed: the strict-mode violation is gone and the proceed click executes.
- `CheckoutPage.placeOrderButton` → scoped to `.payment-method-content` (same latent ambiguity). Validated by
  reasoning only — it is on the `@placesOrder` path, not run against the shared demo; confirm on Docker.
- `setDefaultTimeout(30 s)` in `browser.hooks.ts`; `ProceedToCheckout` email-field wait raised to `Wait.upTo(20 s)`.

Remaining failures on Magebit are **environmental, not code**: the shared cart is nondeterministic (item count
returned 3/7/8 across runs) so the Background cannot build a controlled cart, and the checkout email field
therefore never renders for the validation scenarios. This confirms checkout-flow and count/subtotal assertions
require the clean, resettable Docker store (Item #1). The shared demo remains useful only for cart/selector smoke.

---

#### Item #11: Make the `@placesOrder` end-to-end checkout suite pass — Score: 16 — ✅ DONE 2026-06-05

**Priority Score:** Breakage Probability (6) + Portfolio Impact (7) + Maintenance Burden (3) = **16 points**
**Impact:** The two order-placing scenarios (`@placesOrder`) had never been executed — the multi-step
Knockout.js checkout (shipping address → shipping method → payment → confirmation) was only ever validated by
reasoning. This is the headline end-to-end proof of the suite.
**Effort:** ~2 hours (diagnosed against the live Docker store)
**Status:** ✅ DONE & validated 2026-06-05 — **4/4 scenarios, 40/40 steps green** (`BASE_URL=http://localhost:8080
npx cucumber-js --profile default --tags "@placesOrder"`); read-only smoke still 7/7; `npx tsc --noEmit` clean.
**Area:** Implementation

**Problem / findings (all diagnosed with throwaway Playwright probes against the live Luma DOM, then deleted):**
1. **Payment radio is hidden by design.** Luma renders `input[value="checkmo"]` as a zero-size, `display:none`
   input (`offsetParent` null) and overlays a styled label, so the radio is *never* `isVisible()` — the task
   timed out waiting for it. With a single payment method Magento auto-selects checkmo. Same class of issue as
   Item #10's invalid-email field: act on what Magento keeps visible.
2. **Order-number selector matched nothing.** The success page renders `<p>Your order # is: <span>…</span></p>`
   — there is no `.order-number` element.
3. **The success page has no order-totals block at all.** The old `orderSubtotal` success-page selector was
   unsatisfiable. Luma exposes totals only in the checkout Order Summary sidebar
   (`.opc-block-summary .table-totals`), which is Knockout-rendered and appears only *after* a shipping method
   is chosen (not at the shipping-address step).

**Resolution:**
1. Act on the visible `label[for="checkmo"]` (`CheckoutPage.checkMoneyOrderLabel`); `Wait.upTo(15 s)` for the
   AJAX-rendered payment step (past Serenity's 5 s default).
2. `CheckoutPage.orderNumber` → `.checkout-success p span`.
3. **Spec decision (user, 2026-06-05): verify the subtotal on the checkout Order Summary.** New
   `CheckoutPage.orderSummarySubtotal` (`.opc-block-summary .table-totals .totals.sub .price`), new
   `OrderSummary` question, new step `the order summary subtotal should be "…"`. The "Order multiple
   quantities" outline was rewritten into explicit steps that assert the subtotal at the **payment step**,
   before placing the order. `OrderConfirmation` slimmed to `orderNumber` only.
4. `PlaceTheOrder` confirmation wait hardened to `upTo(20 s)` (AJAX submit + redirect exceeds 5 s default).

**Success Criteria:**
- [x] Both `@placesOrder` scenarios place a real order and reach the confirmation page on the Docker store
- [x] Quantity outline verifies the subtotal (45/90/135) at a real Magento surface
- [x] Read-only smoke unaffected (still 7/7); `tsc` clean

**Follow-up:** `CompleteCheckout` task + the "I complete checkout with valid details" step are now unused (the
outline uses explicit steps) — left as a reusable composite; candidate to prune.

---

#### Item #2: Activate `payment-failure.feature` — Score: 21

**Priority Score:** Breakage Probability (7) + Portfolio Impact (8) + Maintenance Burden (6) = **21 points**
**Impact:** The `@deferred` payment failure scenario is written and tagged but excluded from every run. It is the primary quarantine-strategy demonstration in the credibility checklist.
**Effort:** 2–4 hours (estimate); actual ~real, deep Magento custom-payment work
**Status:** ✅ **DONE & validated 2026-06-09 — full suite 12/12, 94/94 steps green in CI.**
**Area:** Implementation / Infrastructure

**Problem:**
`features/payment-failure.feature` requires a payment method that can deterministically decline an
order. Magento OSS 2.4.8 ships only offline methods (none can fail), and a real gateway sandbox would
add a CI secret + network dependency + cross-origin iframe — against the suite's non-flaky, secret-free
design. The scenario was fully specified and tagged `@deferred`.

**Resolution (see ADR-0005 for the decision + alternatives):**
A custom in-repo test-fixture module **`Portfolio_DeclinePayment`** (code `declinepayment`) baked into
the store image. It declines every order deterministically — no PSP, network, or secrets. Key as-built
points (each found by live DOM probe):
1. Decline forced by an **observer on `sales_model_service_quote_submit_before`** (the gateway adapter's
   `authorize` command was never invoked by offline-style placement → order succeeded).
2. Frontend **renderer clones checkmo's** (`Magento_OfflinePayments` checkmo-method + template) — a bare
   default renderer left Place Order disabled and the core default template 404'd in the baked store.
3. `bake.yml` copies the module, `module:enable`, `config:set active`; no `static-content:deploy` needed.
4. Screenplay: `ProvidePaymentDetails.declined()`, `PlaceTheOrder.attemptExpectingDecline()` (waits for
   the decline message, not the success page), `PaymentError` question, 4 step defs; `placeOrderButton`
   scoped to `.payment-method._active`; decline message at `.message-error`.

**Success Criteria:**
- [x] Payment failure scenario runs and passes in CI (run `27232441089`, 12/12 scenarios)
- [x] `@deferred` tag removed from `payment-failure.feature`
- [x] Quarantine rationale comment in the feature file updated to reflect completion

---

### MEDIUM Priority (Score: 10–19)

#### Item #3: Wire API-driven Background steps — Score: 17

**Priority Score:** Breakage Probability (5) + Portfolio Impact (7) + Maintenance Burden (5) = **17 points**
**Impact:** Background steps currently verify product availability via UI navigation (a fallback). The stated pattern — API setup, UI assertion — is not yet demonstrated in the Background steps.
**Effort:** 3–5 hours
**Status:** ✅ DONE & validated 2026-06-06 — Background is API-driven; smoke 7/7 (43/43) and `@placesOrder` 4/4 (40/40) green with the API precondition exercised in every scenario; `tsc` clean.
**Area:** Implementation

**Problem:**
`src/api/MagentoApiClient.ts` is scaffolded but the Background step `Given a product "..." priced at "..." is available` navigates to the product page rather than calling the REST API. This means:
- Product must already exist in the store (relies on sample data)
- Price is not verified via the API
- The API setup pattern ADR-0003 promises is not demonstrated in the running code

**Resolution Strategy:**
1. Obtain a Magento admin token and set `MAGENTO_ADMIN_TOKEN` env var
2. Complete `MagentoApiClient.verifyProductIsAvailable()` with a working REST V1 search query
3. Add `CallAnApi.at(BASE_URL)` to the actor's abilities in `src/hooks/browser.hooks.ts`
4. Update `src/step-definitions/background.steps.ts` to use `MagentoApi.verifyProductIsAvailable(name, price)`
5. Document the REST endpoints used in `docs/adr/0003-api-driven-test-data-setup.md`

**Success Criteria:**
- [x] Background steps call the Magento REST API, not the UI
- [x] `MAGENTO_ADMIN_TOKEN` documented in README and CI env vars
- [x] ADR-0003 updated with the concrete endpoint and response shape

**Outcome (2026-06-06):** `MagentoApiClient` now authenticates (resolves an admin bearer token once
per run — prefers `MAGENTO_ADMIN_TOKEN`, else mints one from `MAGENTO_ADMIN_USERNAME`/`PASSWORD`) and
`verifyProductIsAvailable(name, price)` queries `/rest/V1/products` (camelCase `searchCriteria`
filter), asserting HTTP 200, `total_count > 0`, the matched name, and the price. The Background step
`background.steps.ts` calls it instead of navigating the UI; the actor gains the `CallAnApi` ability
in `browser.hooks.ts`. A real Magento 2.4.x blocker was found and documented: mandatory admin 2FA
blocks the token endpoint until disabled on the test target (runbook step 6c +
`docs/admin-api-token-guide.md`). Verified green: smoke 7/7, `@placesOrder` 4/4, `tsc` clean.

**Update (2026-06-11) — cart seeding is now API-driven too (review R-03, user decision).** The
`I have "..." in my cart with quantity N` Background previously reused the `AddToCart` UI journey;
it now creates a guest cart via `POST /V1/guest-carts`, adds the item by SKU, and binds the quote
to the browser session through the new **`Portfolio_CartSeed`** test-fixture adopt endpoint (core
Magento has no API for guest-quote-to-session binding — see **ADR-0006**). Required a store image
re-bake (runs `27311621780` failed — `config:set` refuses paths undeclared in a `system.xml` —
then `27311886905` green). Merged as PR #17; CI 12/12 green against the new images.

---

#### Item #4: Publish living documentation — Score: 15

**Priority Score:** Breakage Probability (3) + Portfolio Impact (8) + Maintenance Burden (4) = **15 points**
**Impact:** The Serenity BDD HTML report is a key portfolio artifact — reviewers click through narrated, passing scenarios. Without publishing it, the report only exists locally.
**Effort:** 1–2 hours implementation (done); bake run + maintainer steps to activate
**Status:** ✅ **DONE & LIVE 2026-06-08 — green badge on `main`; Serenity report published to
GitHub Pages (`<title>Serenity Reports</title>`, HTTP 200). Full suite 11/11, 83/83 steps green
against the pre-baked store in CI.**
**Area:** CI / Documentation

**Strategy (implemented 2026-06-07):**
A from-scratch Magento install (~30–40 min) is too slow per push. Two pre-baked GHCR images
snapshot the installed state:
- `magento-store-app:2.4.8` — phpfpm with full Magento source (baked in)
- `magento-store-db:2.4.8` — MariaDB with DB dump in `/docker-entrypoint-initdb.d/`

CI pulls both (~3–5 min) and `docker compose up --wait` seeds volumes from the images
automatically (Docker/MariaDB built-in seeding behaviour). Total CI: ~15–25 min.

**Files added:**
- `Dockerfile.store-app`, `Dockerfile.store-db` — image definitions
- `docker-compose.ci.yml` — compose overlay swapping images for CI
- `.github/workflows/bake.yml` — one-time image builder (manual trigger; needs Marketplace secrets on `bake` environment)
- `.github/workflows/ci.yml` — rewritten: pull images → start store → run suite → deploy Pages

**Maintainer steps (all completed 2026-06-08):**
1. ✅ Add `MAGENTO_PUBLIC_KEY` + `MAGENTO_PRIVATE_KEY` as secrets on the `bake` GitHub environment
2. ✅ Enable GitHub Pages (Settings → Pages → Source → GitHub Actions)
3. ✅ Trigger `bake.yml` (succeeded run `27131449803`; both images built and pushed)
4. ✅ Both GHCR packages public (verified anonymous pull HTTP 200)
5. ✅ Merged to main (PR #3 then PR #4) — green badge live, Pages published

**Success Criteria:**
- [x] GitHub Pages URL serves the Serenity BDD report (`https://gbrooks1970.github.io/magento-checkout-automation/`)
- [x] Report URL linked in the README
- [x] Report updates automatically on every passing CI run (deploy-pages job on every green main push)
- [x] Green badge visible on the repo

**Update (2026-06-08) — `bake.yml` fully debugged and validated; images published.** After five
prior failed runs (session-notes v9 §2), the bake pipeline now completes green end-to-end
(run `27131449803`, commit `a4eaf02` on `main`). Three further bugs were fixed this session:
1. **Missing Dockerfiles on `main`** — `Dockerfile.store-app`/`Dockerfile.store-db` existed only on
   `backlog-4-ci-prebake`; the workflow checks out `main`, so `cp` failed (`cannot stat`). Brought
   both onto `main` (commit `827bd92`).
2. **`mysql` client absent in mariadb:11.4** — added a product-count smoke assertion that initially
   used `mysql` (exit 127); switched to `mariadb` with a `mysql` fallback (commit `3ae126d`).
3. **Empty DB dump (the dangerous one)** — `mysqldump` is also absent (binary is `mariadb-dump`);
   its 127 sat on the left of `| gzip`, so the pipeline went green while pushing an empty 4K
   `store-db` image. Fixed with `mariadb-dump` (fallback `mysqldump`), `set -o pipefail`, and a
   >1MB size guard (commit `a4eaf02`). All fixes mirrored to `backlog-4-ci-prebake`.

**Validated run `27131449803`:** install correct (**2040 Luma products** asserted live), **DB dump
1.4M / 1,401,581 bytes**, both images built and pushed:
`ghcr.io/gbrooks1970/magento-checkout-automation/magento-store-app:2.4.8` and `…/magento-store-db:2.4.8`.

**Update (2026-06-08, cont.) — ITEM CLOSED; badge green and Pages live.** After the bake images
went public, two more rounds surfaced and were fixed:
4. **Empty DB image in CI** — the first `e2e` run pulled the broken 4K `store-db` (pushed before the
   `mariadb-dump` fix); `db-1 exited (1)`. Resolved by the fixed image; re-run got past store start.
5. **Cold-store test flakiness** — the pre-baked store boots with empty Redis FPC + cold OPcache, so
   whichever scenario hit each page type first paid a >15 s render penalty, tripping Serenity's 5 s
   default `Wait` ceiling. The failing scenario migrated run-to-run (add-to-cart, then update/remove,
   then the checkout outline). Fixed in two steps: a **store warm-up** step in `ci.yml` (primes
   homepage + product pages + cart, PR #3), then **hardening every remaining bare `Wait.until`** in
   the checkout/cart tasks to `Wait.upTo(15–20 s)` + polling the order-summary subtotal + raising the
   Cucumber step ceiling 30→60 s (PR #4, commit `552229d`).

**Final green run `27141209665` (main, commit `4e8a738`):** preflight ✅, test ✅ (**11 scenarios /
83 steps, all passed**), deploy-pages ✅. Badge green; report live at
`https://gbrooks1970.github.io/magento-checkout-automation/` (`<title>Serenity Reports</title>`).

**Update (2026-06-11) — ⚠️ the published report had been an EMPTY SHELL since go-live; fixed in
two layers.** The page served HTTP 200 with the right title but contained **zero scenarios** — the
go-live verification above checked only status + `<title>`, which an empty template satisfies.
Two independent defects compounded:
1. **Renderer read the wrong directory** — `serenity-bdd run` defaults `--source` to
   `target/site/serenity` while `ArtifactArchiver` writes to `docs/reports/`; it aggregated an
   empty directory every run. Fixed with `--source ./docs/reports` (**PR #18**, merged).
2. **The Serenity Cucumber adapter never ran** — Cucumber allows one stdout formatter and silently
   drops the rest; `format: ['@serenity-js/cucumber', 'progress-bar']` let the progress bar take
   the stdout slot, so the adapter was never instantiated and **no Serenity JSON was ever written
   anywhere** (the configured crew was starved of events). Proven by a minimal store-free probe;
   fixed by making the adapter the sole formatter (**PR #19**) — ConsoleReporter now provides the
   console narrative. PR #19's CI shows the 12 per-scenario Serenity blocks and a populated
   aggregate. The page itself populates on the first `main` deploy after PR #19 merges.
Lesson recorded: verify report **content** (scenario count on the page), never just HTTP 200 +
title.

---

#### Item #5: Complete ADR concrete examples — Score: 12

**Priority Score:** Breakage Probability (2) + Portfolio Impact (6) + Maintenance Burden (4) = **12 points**
**Impact:** ADRs need concrete before/after code examples so a reviewer sees the proof, not just the reasoning.
**Effort:** 2–3 hours
**Status:** ✅ DONE (2026-06-02)
**Area:** Documentation

**Resolution Strategy:**
1. **ADR-0001** — Add a side-by-side `PageObject` vs Screenplay example using `ProceedToCheckout` as the subject
2. **ADR-0002** — Pin the Serenity/JS version (3.43.2) and add a link to the living-documentation URL once published
3. **ADR-0003** — Link to `src/api/MagentoApiClient.ts`; list the REST V1 endpoints used in the Background steps
4. **ADR-0004** — Note the Playwright version (1.60.0); add a code snippet showing `Wait.until(element, isVisible())` vs a hypothetical Cypress `cy.wait(2000)` anti-pattern

**Success Criteria:**
- [x] All four ADRs have at least one concrete code example
- [x] No "Skeleton" markers remaining in any ADR

**Outcome (2026-06-02):** Verified all four ADRs already carry concrete examples (0001 Page-Object-vs-Screenplay,
0002 crew/hook wiring + version pin, 0003 REST V1 endpoints + indexer/cache, 0004 KO.js wait vs `cy.wait` anti-pattern)
with no skeleton markers. The one genuine fix: **ADR-0002's hook example and note were corrected** — they showed the
per-`Before` browser launch that backlog #8 proved defective, and asserted it was canonical. Now they show the
launch-once `BeforeAll`/`Before`/`AfterAll` pattern and reference the defect record.

---

### LOW Priority (Score: 0–9)

#### Item #6: Complete Gherkin style guide worked example — Score: 8

**Priority Score:** Breakage Probability (1) + Portfolio Impact (5) + Maintenance Burden (2) = **8 points**
**Impact:** `docs/gherkin-style-guide.md` has a placeholder for the before/after refactor example. The principles are documented; the illustrative example is not.
**Effort:** 1 hour
**Status:** ✅ DONE (2026-06-02)
**Area:** Documentation

**Resolution Strategy:**
1. Replace the placeholder comment in `docs/gherkin-style-guide.md` with a real bad scenario (UI-mechanic steps, hard waits, over-specified selectors)
2. Show the same behaviour written declaratively using the real step library from `features/guest-checkout.feature`
3. Add inline commentary on each change and why it matters

**Success Criteria:**
- [x] No placeholder comments remaining in `docs/gherkin-style-guide.md`
- [x] Before/after example uses real step text from the suite

**Outcome:** Placeholder replaced with a bloated `before` (URL navigation, hard waits, over-specified selectors, currency symbols, grand-total assertion) refactored into the real `Complete a guest order with valid details` scenario, with seven commentary sections each mapping a change to a documented principle.

---

#### Item #7: Update README run-instructions — Score: 7

**Priority Score:** Breakage Probability (1) + Portfolio Impact (4) + Maintenance Burden (2) = **7 points**
**Impact:** The README has a "Placeholder. To be completed..." note in the Running the suite section.
**Effort:** 30 minutes
**Status:** ✅ DONE (2026-06-02) — unblocked early; the smoke command needs no live target
**Area:** Documentation

**Resolution Strategy:**
1. Replace the placeholder with the confirmed `BASE_URL`, install steps, and run commands
2. Add `HEADLESS`, `MAGENTO_ADMIN_TOKEN` env var documentation
3. Add link to the published Serenity BDD report (once Item #4 is done)

**Outcome (2026-06-02):** README "Running the suite" placeholder replaced with two documented paths —
the live read-only smoke (`BASE_URL=https://magento2-demo.magebit.com npm run test:smoke`, with the
tag-scoping safety warning and a Windows PowerShell note) and the Docker full-suite path. Added
`npx playwright install chromium` step and a "Continuous integration" section. Added a `test:smoke`
npm script. "Status" section updated to reflect the validated live methodology. Forward-referenced
items remain: `MAGENTO_ADMIN_TOKEN` (with #3) and the published report link (with #4).

---

### MEDIUM Priority (Score: 10–19)

#### Item #12: Screenshots in the test reports (configurable) — Score: 12 — ✅ DONE 2026-06-19

**Priority Score:** Breakage Probability (2) + Portfolio Impact (7) + Maintenance Burden (3) = **12 points**
**Impact:** The Serenity living documentation narrated each scenario but carried no screenshots — a
reviewer saw the steps, not the storefront. Screenshots make the published report a stronger
portfolio artefact and give a maintainer real forensic evidence on a failure.
**Effort:** 3–5 hours
**Status:** ✅ DONE & type-clean 2026-06-19 — implemented + gating verified; full-suite render
verified in CI on the PR (the local Docker store is the only render target; CI is the verification path).
**Area:** Reporting / CI
**Provenance:** Promoted from `docs/planning/proposals/0001-screenshots-in-test-reports.md` (designed
as future work, then promoted on user decision). Decision recorded in **ADR-0007**.

**Problem:**
Serenity/JS can embed browser screenshots via the `Photographer` crew member, but it was never
wired in. Screenshots must be **configurable by environment**: rich locally (where an illustrated
report is the point) and lean in CI (which publishes the report on every green `main` push).

**Resolution (see ADR-0007 for the decision + alternatives):**
1. New `src/config/screenshots.ts` — `photographer()` resolves a `Photographer` crew member (or
   `null`) from the environment: explicit `SCREENSHOTS=off|failures|all` overrides; otherwise
   **default ON locally** (`TakePhotosOfInteractions`), **OFF in CI** (detected via `CI=true`).
2. `src/serenity.config.ts` appends the crew member conditionally (`...(photo ? [photo] : [])`) so
   the crew is byte-for-byte the prior baseline when off — no collision with the sole-stdout-formatter
   rule (the `Photographer` is a crew member, not a Cucumber formatter); `cucumber.js` untouched.
3. Documented in `README.md` (env-var table), `docs/qa-strategy.md` (§4), and ADR-0007.

**Success Criteria:**
- [x] `npx tsc --noEmit` clean.
- [x] Env gating verified across all six combinations (local on/off/failures, CI off/failures/all override).
- [x] Crew unchanged when `SCREENSHOTS=off` / CI default (zero overhead).
- [x] Does not touch `src/hooks/browser.hooks.ts` (the fragile per-scenario isolation reset, #10).
- [ ] Full suite renders screenshots and stays 7/7 (smoke) & 12/12 (default) — **verified on the PR's CI e2e run** (local Docker store is the only render target).

---

#### Item #13: Trace + video capture on failure — Score: 11 — ✅ Resolved 2026-07-17

**Priority Score:** Breakage Probability (2) + Portfolio Impact (5) + Maintenance Burden (4) = **11 points**
**Impact:** When a CI scenario fails, the only forensic evidence today is the Serenity narrative and
(since Item #12) a failure screenshot. A single still frame often does not explain a Knockout.js
timing failure — what the page was doing *before* the assertion matters. Trace + video give a
maintainer the missing context.
**Effort:** 2–4 hours
**Status:** ✅ DONE 2026-07-17 — promoted from planning proposal **0002** (user decision 2026-06-19)
**Area:** Test infrastructure / CI
**Provenance:** `docs/planning/proposals/0002-trace-video-capture-on-failure.md` (sketch-level; promoted, not yet designed in detail).

**Problem:**
Failure diagnosis relies on a static screenshot plus the step narrative; neither captures the
asynchronous KO.js render sequence that most checkout flakes turn on.

**Resolution Strategy (sketch — refine on implementation):**
1. Enable Playwright tracing and video on the browser context for failed scenarios — start tracing
   in the relevant hook, discard on pass, archive on fail.
2. Attach the `.zip` trace + `.webm` video as Serenity artifacts alongside the failure screenshot.
3. Gate it exactly as Item #12 gated screenshots — **off by default**, opt-in via an env var (e.g.
   `TRACE=on-failure`), and on locally only when explicitly asked (traces are large).

**Success Criteria:**
- [x] A deliberately-failed scenario produces a trace + video attached to the Serenity report.
- [x] Default run (no env var, and CI default) captures nothing and is byte-for-byte unchanged — zero overhead when off.
- [x] Per-scenario isolation (Item #10) re-verified green after the context-path change (see dependency).
- [x] `npx tsc --noEmit` clean; smoke 7/7 and default 12/12 unaffected.

**Dependency / risk:** tracing changes the context-creation path that the per-scenario isolation
reset (`src/hooks/browser.hooks.ts`, the cart-leak fix — Item #10) is carefully tuned around. Any
trace work **must** re-verify isolation; recreating the context per scenario is exactly what that
code deliberately avoids. This coupling is why it was held as a separate item, not a rider on #12.

**Resolution:** Implemented in `src/hooks/browser.hooks.ts`, gated behind `TRACE=on-failure`
exactly as sketched. Design resolves the dependency/risk above the SAFEST way, confirmed only once
a live store was available to test against (this item was `BLOCKED` for that reason until
2026-07-17): when `TRACE` is unset, `Before`/`After` take the pre-existing branches completely
unmodified — the default shared-context cart-isolation reset (Item #10) is untouched and
unreached. When `TRACE=on-failure`, every scenario instead gets a **freshly-created, isolated**
`BrowserContext`+`Page` (`BrowseTheWebWithPlaywright.usingPage`, not `.using(browser)`) — the only
way to get a per-scenario Playwright video (`recordVideo` is a context-creation-time option) — with
tracing started on it; trace+video are ALWAYS captured (the result isn't known until the scenario
ends) and finalised in `After`: kept (`docs/reports/traces/<slug>.zip`,
`docs/reports/videos/<slug>.webm`) only if the scenario failed, deleted if it passed, so a green
`TRACE=on-failure` run leaves both directories empty.
**One deviation from the sketch's step 2** ("attach... as Serenity artifacts"): read
`@serenity-js/serenity-bdd@3.43.2`'s `ArtifactArchiver.notifyOf()` source — it only archives
`Photo` and `TestReport` artifact instances, with no generic/binary artifact type video or trace
zips could use. Co-located them instead, discoverable by matching the Serenity JSON reports'
own naming convention.
**Verification (live store, 2026-07-17):** baseline `npm test` 12/12 green. Deliberately broke the
shared `cart subtotal should be` step (reverted immediately after) — this fanned out to 3 scenarios
across two features, giving 3 simultaneous failures to verify against: `TRACE=on-failure` produced
exactly 3 trace `.zip` + 3 video `.webm` files, correctly named, and exactly 0 for the 5 passed
scenarios (`unzip -l` confirmed a valid `trace.trace`/`trace.network`/resources bundle). After
reverting, re-ran `npm test` (`TRACE` unset) — 12/12 green, unchanged from baseline. Re-ran the full
suite again with `TRACE=on-failure` set (every scenario now on the isolated-context path) — **12/12
green, confirming Item #10's cart isolation holds** (a fresh context has no shared cookies to leak
by construction — a different, simpler isolation mechanism than the default path's clear-cookies
dance, but verified equivalent). `npm run test:smoke` — 7/7 green. `npx tsc --noEmit` clean.

---

#### Item #14: Cross-browser run matrix (Firefox / WebKit) — Score: 15 — ✅ Resolved 2026-07-17 (drift documented, not fixed)

**Priority Score:** Breakage Probability (3) + Portfolio Impact (6) + Maintenance Burden (6) = **15 points**
**Impact:** The suite only ever runs on Chromium. "Works in Chromium" is not "works in the
storefront" — Luma's Knockout.js checkout can behave differently across engines. Cross-engine
coverage materially strengthens the portfolio claim.
**Effort:** 4–6 hours
**Status:** ✅ DONE 2026-07-17 (drift documented, not fixed — see Resolution) — promoted from planning proposal **0003** (user decision 2026-06-19)
**Area:** Test infrastructure / CI
**Provenance:** `docs/planning/proposals/0003-cross-browser-run-matrix.md` (sketch-level; promoted, not yet designed in detail).

**Problem:**
Engine-specific selector/timing drift is invisible while only Chromium runs; a real storefront is
exercised by Firefox and WebKit users too.

**Resolution Strategy (sketch — refine on implementation):**
1. Parameterise the browser launch in `src/hooks/browser.hooks.ts` by a `BROWSER` env var
   (`chromium` | `firefox` | `webkit`, default `chromium`).
2. Add a CI matrix dimension over the three engines.
3. Keep Chromium the **required** gate; run Firefox / WebKit as **non-blocking** matrix legs first,
   promoting them to required only once green and stable.

**Success Criteria:**
- [x] The suite runs under `BROWSER=firefox` and `BROWSER=webkit` locally (Playwright browsers installed).
- [x] CI runs a matrix over the three engines; Chromium remains the required gate, the other two non-blocking initially.
- [x] Any engine-specific selector/timing drift surfaced is triaged and either fixed or documented.
- [x] `npx tsc --noEmit` clean.

**Dependency / risk:** roughly triples CI minutes on the slowest part of the pipeline, and will
surface real engine-specific drift that needs triage — budget for the findings, not just the wiring.

**Resolution:** `BROWSER` env var wired into `src/hooks/browser.hooks.ts`; CI matrix added
(chromium required, firefox/webkit `continue-on-error: true`). Real drift surfaced on PR #37's CI
(`run 29579215648`, 2026-07-17): **Firefox** — 1 scenario timed out waiting for the add-to-cart
success message (16s 928ms of a 15s wait). **WebKit** — pervasive: 9+ scenarios timed out across
add-to-cart, quantity-input, delete-button, and checkout-navigation waits (15–20s waits routinely
exceeded), suggesting WebKit genuinely renders/settles slower against this storefront than the
tuned Chromium timeouts assume, not isolated flakes. **Documented, not fixed** (per this item's own
"triaged and either fixed or documented" criterion) — diagnosing/tuning engine-specific wait
strategies needs a live interactive session against the Magento store, which this environment
doesn't have. **Follow-up:** a future item should either raise WebKit-specific timeouts or
investigate why WebKit settles slower, before promoting it out of non-blocking.

---

#### Item #15: Engine-aware wait tuning for Firefox/WebKit — Score: 11 — ✅ Resolved 2026-07-20

**Priority Score:** Breakage Probability (3) + Portfolio Impact (4) + Maintenance Burden (4) = **11 points**
**Impact:** Item #14 documented, not fixed, real Firefox/WebKit timing drift (Firefox: one
add-to-cart timeout; WebKit: pervasive timeouts across add-to-cart, quantity-input, delete-button,
and checkout-navigation waits). Every wait ceiling in the suite is a Chromium-tuned literal
(15–20 s), so the drift is a portability gap, not a WebKit bug — and it is the reason those two
legs cannot yet be promoted to required.
**Effort:** Completed in one live interactive session against the Dockerised Magento store.
**Status:** ✅ DONE & live-validated 2026-07-20 — implementation is complete; promotion remains
deliberately deferred until the operational evidence gate below is met.
**Area:** Test infrastructure / CI
**Provenance:** `.review/CODE_REVIEW_CLAUDE_Fable_5_v2_20260718T0033Z/` Risk 3 and Risk 6 item 2.

**Problem:**
Item #14's CI matrix runs Firefox/WebKit as non-blocking legs, but with no tracked path to ever
promote them to required — the follow-up existed only inside Item #14's own resolution prose, not
as its own item. Separately, every explicit wait ceiling in `src/tasks/*.ts` encodes
Chromium-against-this-store timing (e.g. `AddToCart.ts` 15 s, `ProvideShippingDetails.ts` 20 s),
which Item #14's findings show is not engine-portable.

**Resolution Strategy (sketch — refine on implementation):**
1. Either raise WebKit/Firefox-specific wait ceilings (e.g. an engine-aware duration helper reading
   `BROWSER` and applying a per-engine multiplier, replacing the scattered literals — this would
   also resolve the review's Risk 6 wait-ceiling-portability note structurally), or diagnose why
   WebKit genuinely renders/settles slower against this storefront and fix the root cause.
2. Needs a live interactive session against the Magento store (Docker bring-up) — not scriptable
   from evidence alone, since tuning requires observing actual render timing per engine.
3. Define explicit **promotion-to-required criteria** once tuned: e.g. N consecutive green CI runs
   per engine on the weekly schedule (TRIAGE-03), then flip `continue-on-error` off for that engine
   in `.github/workflows/ci.yml`.

**Resolution:** `src/config/wait-durations.ts` is now the single source of engine-aware ceilings for
responsive UI, asynchronous updates, complex renders, route transitions, and Cucumber steps; all
scattered `Duration.ofSeconds(...)` literals were replaced with semantic tiers. Live investigation
also fixed present-but-off-viewport assertions in the add-to-cart and shipping-address flows,
replaced the cached header counter as the hard cart oracle, and added explicit checkout-route
recovery for exploratory engines. Recovery is always reported to stderr with a `[MAG-15 ...
recovery]` prefix so green scenarios cannot conceal a fallback. Chromium remains strict.

**Success Criteria:**
- [x] Engine-aware wait ceilings and root-cause fixes are implemented and verified against a live
  store: final full suites were Chromium 12/12, Firefox 12/12, and WebKit 12/12 on 2026-07-20.
- [x] Explicit promotion-to-required criteria are recorded: three consecutive eligible weekly/main
  CI runs at 12/12 with zero `[MAG-15 ... recovery]` messages, promoted one engine at a time.
- [x] Promotion remains deferred until that consecutive-run evidence exists; no Firefox/WebKit
  required-gate claim is made from the local green runs.

**Promotion counter (observable):** the running three-run tally is tracked in the **promotion
tracker** table in `docs/qa-strategy.md` (currently Firefox 0/3, WebKit 0/3), and each exploratory
CI leg prints a `MAG-15 promotion` line in its run summary reporting whether that run was eligible
(passed with no `[MAG-15 ... recovery]` telemetry) — so the evidence is observable rather than
remembered (Opus_4_8 v2 Risk 3, CODEX-10).

**Dependency / risk:** live-store access was available and the implementation dependency is
resolved. Remaining risk is operational: Firefox/WebKit still need fallback-free CI evidence before
either `continue-on-error` setting can be removed.

---

## Resolved Items

#### Phase 1–3 implementation ✅ Resolved 2026-06-02

**Resolution:** Repository established from bundle; author email rewritten to noreply; pushed to GitHub. Serenity/JS project initialised. Full Screenplay layer (interactions, tasks, questions, hooks, step definitions) implemented. TypeScript compiles clean.
**See:** Commit `9e3f8e6` — `Implement Screenplay layer: interactions, tasks, questions and step definitions`

---

## Summary

Items are banded by their own priority score (the body heading an item sits under is
historical; the score governs the band — e.g. #2 scores 21 = HIGH).

| Priority | Count | Status |
|---|---|---|
| HIGH (20–30) | 4 | #1 (27) ✅ done; #2 (21) ✅ DONE (decline module, 12/12 green); #8 (26) ✅ done; #9 (20) ✅ done |
| MEDIUM (10–19) | 9 | #3 (17) ✅ done; #4 (15) ✅ DONE (badge green, Pages live); #5 (12) ✅ done; #10 (18) ✅ done; #11 (16) ✅ done; #12 (12) ✅ DONE (screenshots, ADR-0007); #13 (11) ✅ DONE 2026-07-17 (trace/video, from 0002); #14 (15) ✅ DONE 2026-07-17 (cross-browser, drift documented, from 0003); #15 (11) ✅ DONE 2026-07-20 (engine-aware waits and live root-cause fixes) |
| LOW (0–9) | 2 | #6 (8) ✅ done; #7 (7) ✅ done |
| **Outstanding** | **0 unauthorised (1 PR pending merge)** | `MAG-MAINT-09` (`XPS-01` Tranche 3 PR, approved `2026-12-23`) implements `MAG-MAINT-03`, `04`, `06`, `07`, `08` and all 9 `Antigravity_Gemini_4_v1` review risks; awaiting owner merge and post-merge exact-main verification. `MAG-MAINT-01`, `MAG-MAINT-02` and `MAG-MAINT-05` are resolved. Historical Items #1–#15 remain resolved. Firefox/WebKit remain exploratory under Item #15's existing promotion gate. |
| Resolved (phases 1–3) | 1 | ~20 hrs completed |

---

## Portfolio Credibility Checklist

| Item | Status | Backlog ref |
|---|---|---|
| Commit history shows specs before implementation | ✅ Done | — |
| ADRs complete with concrete examples | ✅ Done | Item #5 |
| Green CI badge, demonstrably non-flaky | Scheduled main run [50816307582](https://github.com/GBrooks1970/magento-checkout-automation/actions/runs/50816307582) (`2026-12-21`) passed all 7 jobs (`preflight`, `audit`, `compute-browsers`, `chromium`, `firefox`, `webkit`, `deploy-pages`). Both 9 December merges (`48332402863`, `48335539543`) passed audit and Chromium 12/12. `MAG-MAINT-09` PR adds full `npm run verify` in `audit`, weekly `dependency-audit.yml`, and hosted PR Chromium proof prior to owner merge. | MAG-MAINT-09 / MAG-MAINT-05 / Item #4 |
| Living documentation published (GitHub Pages) | ✅ Done — live at gbrooks1970.github.io/magento-checkout-automation | Item #4 |
| Gherkin style guide with refactor example | ✅ Done | Item #6 |
| Quarantine strategy demonstrated (`@deferred`) | ✅ Done — activated & exercised (12/12 green) | Item #2 |

---

## Phase Plan

| Phase | Items | Effort | Gate |
|---|---|---|---|
| Phase 4 — CI target | #1 (Docker or sandbox) | 4–8 hrs | Tests run green |
| Phase 4b — Payment | #2 (activate @deferred) | 2–4 hrs | Payment scenario passes |
| Phase 4c — API wiring | #3 (Background steps) | 3–5 hrs | No UI fallback in Background |
| Phase 5 — Polish | #4 (living docs), #5 (ADRs), #6 (style guide), #7 (README) | 4–6 hrs | All checklist items green |
