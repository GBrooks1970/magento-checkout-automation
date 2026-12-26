---
version: 1
created: 2026-12-26T12:52Z
updated: 2026-12-26T12:52Z
project: magento-checkout-automation
type: walkthrough
item: MAG-MAINT-09
language: en-GB
---

# Walkthrough: MAG-MAINT-09 — XPS-01 Tranche 3 remediation (2026-12-26)

## Scope & Approval Record

- **Plan:** [`docs/implementation-plans/2026-12-23_mag-maint-09-xps-01-tranche-3-remediation.md`](../implementation-plans/2026-12-23_mag-maint-09-xps-01-tranche-3-remediation.md) (`v1`, approved `2026-12-23` by Gary Brooks selecting `M-1(a)`..`M-5(a)`).
- **Base revision:** `main` @ `17eca7cf152254457f16e96f4d2a009cbc3aaa60` (`17eca7c`).
- **Branch:** `maint/mag-maint-09-xps-01-tranche-3-remediation` (unmerged PR; owner retains sole merge authority).
- **Exploratory engines (Item #15):** Preserved verbatim (`continue-on-error: ${{ matrix.browser != 'chromium' }}` on `main`/schedule/`workflow_dispatch`).

## Ordered Scoped Commits

1. `a8b4075` — `docs(plans): record owner approval for MAG-MAINT-09 v1` (approval-first gate: plan + `_index.md` only)
2. `549fd86` — `chore(deps): align Serenity 3.50, Playwright 1.66, Cucumber 13 and Node 24 (.nvmrc)`
3. `9ecdaa0` — `feat(guards): add fail-closed verdict scripts, count source and report hygiene`
4. `c1e4e35` — `fix(runtime): harden API guards, cart sync, UI oracles and lifecycle teardown`
5. `a902555` — `ci(supply-chain): add weekly audit workflow, SHA-pin Node 24 Actions and digest-pin sidecars`
6. Commit 6 (this commit) — `docs(reconcile): align 10 docs, backlog v20, implementation log and walkthrough`

## Local Docker-Free Verification Evidence

Executed on Windows host (`Node v24.18.0`, `npm 11.16.0`, Docker Desktop stopped):

| Gate | Command | Result |
|---|---|---|
| Clean install & peer tree | `npm ci --no-audit && npm ls --all` | Exit `0` (206 packages, `semver@7.8.6` unified, 0 peer warnings) |
| Production audit | `npm audit --package-lock-only --omit=dev` | Exit `0` (`found 0 vulnerabilities`) |
| Full audit | `npm audit --package-lock-only` | Exit `0` (`found 0 vulnerabilities`) |
| Fail-closed audit gate | `npm run audit:ci` | Exit `0` (`audit:ci OK - 0 high/critical (moderate 0, low 0).`) |
| Full verify gate | `npm run verify` | Exit `0` (`tsc --noEmit` 0 errors, `57/57` unit tests across `25` suites, `audit:ci` OK, `verify:dry-runs` `12/12` default & `7/7` smoke) |
| Report cleaner | `npm run clean:reports` | Exit `0` (removed 1,721 stale local artefacts + 2 dirs, preserved `.gitkeep`) |

## All 11 Mandatory Failing Negative Controls Proven

Every negative control ran inside `npm run test:unit` (`57/57` passing):

1. `scripts/verify-dry-runs.mjs` (`test/unit/verdict-scripts.test.ts`): rejects `11` vs `12` default, `6` vs `7` smoke, undefined steps, ambiguous steps, and missing summary line.
2. `scripts/audit-ci.mjs` (`test/unit/audit-ci.test.ts`): rejects empty stdout, non-JSON HTML `502`, `{}` missing `metadata.vulnerabilities` (exhausting 3 retries and exiting `1` per `M-3(a)`), and fails immediately on `high: 1`.
3. `scripts/check-ghcr-images.mjs` (`test/unit/verdict-scripts.test.ts`): rejects `1` image, `3` images, bare tag without `@sha256:`, and truncated 32-hex digest.
4. `scripts/check-serenity-reports.mjs` (`test/unit/verdict-scripts.test.ts`): rejects missing dir, empty dir (`0` files), 0-byte JSON, invalid JSON, empty object `{}`, and short count (`9` vs `10`).
5. `scripts/check-compose-loopback.mjs` (`test/unit/verdict-scripts.test.ts`): rejects missing `host_ip` on `app`, second-exposed-port bypass on `db` (`3306`), short-form exposed `redis` port, and `0` published ports.
6. `src/api/magento-response-guards.ts` & `MagentoApiClient` (`test/unit/magento-api-guards.test.ts`): rejects `null`, `123`, `""`, `{ items: "wrong" }`, `{ total_count: 1, items: [{}] }` naming endpoint and received shape; hanging `fetchImpl` aborts cleanly via `AbortSignal.timeout`.
7. `src/interactions/VerifyCartSeedAdoption.ts` (`test/unit/magento-api-guards.test.ts`): rejects HTTP `404` HTML, HTTP `400`, non-JSON, and `{"ok":false,"error":"No active quote"}`.
8. `src/config/money-match.ts` & `src/config/css-escape.ts` (`test/unit/money-match.test.ts`, `test/unit/css-escape.test.ts`): rejects `"$145.00"`, `"$45.009"`, `"$1,045.00"` against `exactMoneyPattern("45.00")`; rejects `""` and `"Pending"` against `/^\d+$/`; escapes `15" Bag` to `15\" Bag`.
9. `SERENITY_ARCHIVE=off` & `scripts/clean-reports.mjs` (`test/unit/report-hygiene.test.ts`): proves `verify-dry-runs.mjs` adds `0` files to `docs/reports/` and `cleanReportsDir` removes `.json`/`.png`/`traces/`/`videos/` while preserving `.gitkeep`.
10. `src/hooks/trace-finalise.ts` (`test/unit/trace-finalise.test.ts`): proves `context.close()` still runs inside `finally` when `context.tracing.stop()` rejects; proves stderr warnings on unrecognised `TRACE` and `SCREENSHOTS`.
11. `test/unit/workflow-contract.test.ts`: proves validator rejects unpinned `actions/checkout@v7`, rejects `audit` job missing `npm run verify`, and rejects mutable container tags lacking `@sha256:<64-hex>`.

## Next Operational Steps

1. Push `maint/mag-maint-09-xps-01-tranche-3-remediation` and open ONE unmerged PR targeting `main`.
2. Watch hosted GitHub Actions PR CI (`e2e` incl. Dockerised Magento 2.4.8 Chromium 12/12 + 10 Serenity JSON reports, and `dependency-audit`) until 100% green and `mergeStateStatus=CLEAN`.
3. Return cleanly to local `main` and present PR evidence to owner (`Gary Brooks`) for merge authority.
