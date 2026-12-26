# Dependency audit and freshness policy

**Status:** Executable policy (SEC-01, from code review `CLAUDE_Opus_4_8 v2`, 2026-07-30). This is
the single source of truth for how dependency vulnerabilities gate the build, and for the manual
freshness cadence around them. SEC-01 subsumes the former worklist item CODEX-11 (CODEX review v1
Risk 8): an enforced gate replaces a documented-only cadence, and CODEX-11's residual manual review
notes are recorded here.

## The gate

```
npm run audit:ci    # -> node scripts/audit-ci.mjs (parses `npm audit --package-lock-only --json`)
```

- **Severity threshold: `high`.** The gate fails the build on any advisory of **high** or
  **critical** severity, across runtime and dev/test dependencies (a compromised test toolchain is
  still a supply-chain risk). Moderate and low findings are reported and triaged into the backlog
  instead of silently accruing.
- **Fail-closed on unusable audit output (`MAG-MAINT-06` / Decision `M-3(a)`).** `npm audit`
  conflates a real HIGH+ finding with transient registry/endpoint failures (e.g. HTTP 400/502/503).
  [scripts/audit-ci.mjs](../scripts/audit-ci.mjs) parses `npm audit --package-lock-only --json`
  by **content**, requiring valid numeric `metadata.vulnerabilities` counts: `>= 1` high/critical
  advisory fails immediately (exit `1`); a valid report with `0` high/critical passes (exit `0`);
  empty, malformed, or missing-counts output is retried up to **3 attempts** and, if still
  unusable, **fails closed (exit `1`)** so an advisory-endpoint outage can never turn the security
  gate silently green (a transient outage is cleared by re-running the job). Every negative-control
  path is unit-tested in `test/unit/audit-ci.test.ts`. Node built-ins only; no new dependency in
  the tree being audited.
- **Where it runs:**
  - The dedicated `audit` job in [.github/workflows/ci.yml](../.github/workflows/ci.yml) runs
    full `npm run verify` (`tsc --noEmit`, `test:unit`, `audit:ci`, and counted dry-runs) on every
    push and pull request, **independent of Docker preflight**.
  - [.github/workflows/dependency-audit.yml](../.github/workflows/dependency-audit.yml) (`XPS-01`
    Decision D6) runs weekly (Mondays 06:00 UTC), on manual dispatch, and on dependency-surface
    PRs with read-only permissions, capturing prod + full JSON audit artefacts (7-day retention),
    enforcing zero production vulnerabilities (`npm audit --package-lock-only --omit=dev`), and
    running `npm run audit:ci`.
- **Local:** run `npm run verify` (or `npm run audit:ci` + `npm audit --package-lock-only`) before
  committing any manifest or lockfile change.

## Current state

  - **26 December 2026 (`MAG-MAINT-09` / `XPS-01` Tranche 3).** Coordinated
    toolchain alignment (`M-1(a)`) upgraded all eight `@serenity-js/*` packages
    (`3.43.2 -> 3.50.0`), `playwright` and `@playwright/test` (`1.60.0 -> 1.66.1`),
    `@cucumber/cucumber` (`12.9.0 -> 13.3.0`), and `@types/node` (`^20.0.0 -> 24.19.5`),
    while pinning the CI Node LTS runtime via `.nvmrc` (`24`) and aligning
    `engines.node` to `"^22.22.2 || ^24.15.0 || >=26"` (`M-2(a)`). All three
    legacy `overrides` (`axios`, `brace-expansion`, and cross-major Cucumber 12
    `glob`) are retired and replaced by one parent-scoped patch override
    `"@cucumber/cucumber@13.3.0": { "semver": "7.8.6" }` clearing all 11
    moderate `GHSA-rfgr-cjwv-66j6` entries to **0 vulnerabilities** (`--omit=dev`
    and full lockfile). **Removal trigger:** remove this scoped patch override
    once an upstream `@cucumber/cucumber` release declares `semver >= 7.8.6`.
  - **9 December 2026.** On main at `61a0774`, the original lock produced
    one high and four moderate affected package entries. The
    [MAG-MAINT-05 repair](implementation-plans/2026-12-09_mag-maint-05-audit-repair.md#outcome)
    cleared all five entries. The [repair merge](https://github.com/GBrooks1970/magento-checkout-automation/actions/runs/48332402863) and the
    [workflow merge](https://github.com/GBrooks1970/magento-checkout-automation/actions/runs/48335539543) both passed the audit with zero findings.
    A fresh locked install at `8d48e2e` confirmed the result locally.
  - **Exceptions** remain at zero. The high and critical gate still covers
    the full dependency tree, including test tools.

## Temporary exceptions

`npm audit` has no native time-boxed allowlist, so an unavoidable HIGH+ finding that cannot yet be
remediated is **recorded here** and the gate is narrowed only for that advisory, never disabled
wholesale. Every exception MUST carry: the advisory id (`GHSA-...`/CVE), the package and dependency
path, an accountable owner, the reason it cannot be remediated now, a hard **expiry** review date,
and a link to the advisory and tracking issue. An exception past its expiry is treated as a failure
at review time. There are no active exceptions today.

## Remediation history

- **26 December 2026, MAG-MAINT-09 (`XPS-01` D4 / `M-1(a)`).** The newly disclosed
  moderate `semver` ReDoS advisory ([GHSA-rfgr-cjwv-66j6](https://github.com/advisories/GHSA-rfgr-cjwv-66j6),
  fixed in `7.8.6`) produced 11 moderate entries across `@cucumber/cucumber@12.9.0`
  and `@serenity-js/*@3.43.2`. Coordinated alignment to `@serenity-js/*@3.50.0`,
  `playwright@1.66.1`, `@playwright/test@1.66.1`, `@cucumber/cucumber@13.3.0` and
  `@types/node@24.19.5` (holding `typescript` on `5.9.x`) retired all three legacy
  `overrides` (`axios`, `brace-expansion`, and Cucumber 12 `glob`) and cleared 10
  of the 11 entries natively. One parent-scoped patch override
  `"@cucumber/cucumber@13.3.0": { "semver": "7.8.6" }` cleared the remaining entry
  (`npm audit --package-lock-only` = 0). **Removal trigger:** delete the scoped
  override once upstream `@cucumber/cucumber` adopts `semver >= 7.8.6`.
- **9 December 2026, MAG-MAINT-05.** The [high minimatch advisory](https://github.com/advisories/GHSA-cf2h-pxjq-68xw)
  affects 11.0.5. Updating minimatch alone left four moderate package
  entries. Moving the existing Cucumber 12.9.0 override from glob 14.0.2
  to 14.0.9 clears the remaining glob findings. Its declared range admits
  the locked minimatch 11.0.12 without a global minimatch override.
  Cucumber declares glob 13.x. A future removal of the override needs
  compatibility evidence from discovery, live checkout and reports.
- **9 November 2026, MAG-MAINT-02.** The first scoped glob override cleared
  the three moderate package entries left by MAG-MAINT-01. The full audit
  was clean at that time. See the [earlier repair](implementation-plans/2026-11-09_mag-maint-02-phase-3.md).
- **9 November 2026, MAG-MAINT-01 acceptance.** Main run `42541336270` cleared
  five high package findings and left three moderate entries for MAG-MAINT-02.
- **2026-11-08, MAG-MAINT-01:** Axios override **1.18.1 -> 1.21.0**, brace-expansion override
  **^5.0.9 -> 5.0.12**, and resolved follow-redirects **1.16.0 -> 1.16.2** clear the five HIGH
  package findings reproduced by main run `40277606923`. These retain the prior override strategy
  and leave all direct toolchain pins and Node requirements unchanged. Examples of the repaired
  advisories: [Axios ReDoS](https://github.com/advisories/GHSA-c29m-xwm3-cm6r),
  [brace-expansion recursion](https://github.com/advisories/GHSA-qhr7-859c-m2p7), and
  [follow-redirects credential handling](https://github.com/advisories/GHSA-mrwp-f3q8-3g9p).
  The three MODERATE package findings remain tracked as MAG-MAINT-02, not suppressed.
- **`brace-expansion` -> `5.0.8`** (advisory GHSA-mh99-v99m-4gvg, DoS/OOM). A transitive dev-only
  advisory reached the tree via `@cucumber/cucumber -> glob -> minimatch@10.2.5 -> brace-expansion@5.0.7`.
  npm's advisory range is `<=5.0.7`, so `5.0.8` is the clearing release; it is a dual package whose
  `require` export resolves to a CommonJS build, so the CJS `minimatch` consumer still loads it, and
  its `expand()` API is stable. Pinned via `overrides` in [package.json](../package.json); the
  Playwright/Serenity pins were untouched at the time (override retired in `MAG-MAINT-09`). `npm audit` = 0 after the override.

## Manual freshness cadence (subsumes CODEX-11)

The automated gate covers HIGH+ advisories; the following are reviewed manually on a **quarterly**
cadence (or sooner if an advisory or a required upgrade forces it):

- `npm audit` moderate/low findings - triage into the backlog; do not let them accrete silently.
- `npm outdated` - note majors behind and the reason each is deferred.
- **GitHub Actions SHA review** - the workflow actions are pinned to full commit SHAs (CODEX-08, see
  the runbook below); the pins are periodically re-reviewed and refreshed to the current patch of the
  same major.
- **Base-image, sidecar & GHCR digest review** - all six Compose runtime containers
  (`docker-compose.yml` + `docker-compose.ci.yml`) and both store Dockerfiles
  (`Dockerfile.store-app`, `Dockerfile.store-db`) are pinned with immutable `@sha256:` digests
  (`CODEX-09` + `MAG-MAINT-09` / `M-4(a)`), enforced in unit tests (`test/unit/workflow-contract.test.ts`)
  and CI preflight (`scripts/check-ghcr-images.mjs`). Check for security refreshes quarterly.
- **Serenity / Node / Playwright upgrade boundary** - CI pins Node 24 LTS via `.nvmrc`
  (`engines.node: "^22.22.2 || ^24.15.0 || >=26"`). Upgrade Serenity/JS, Cucumber, Playwright and
  Node deliberately, verifying the single-stdout-formatter constraint and counted dry-runs each time.

A finding opens **required backlog work** when it is a HIGH+ advisory, a security refresh of a
consumed image, or an upgrade blocking a supported-version boundary; anything else may be recorded
as an **accepted deferred update** with a dated note.

### Inactive scheduled workflow recovery

GitHub reported `e2e` as `disabled_inactivity` during the 2026-11-08 maintenance review. Check the
complete workflow inventory, including disabled workflows; an old successful `bake-store-images`
run is not E2E evidence. After diagnosing and preparing the repair, reactivate the existing lane:

```sh
gh workflow enable 287633364 --repo GBrooks1970/magento-checkout-automation
gh api repos/GBrooks1970/magento-checkout-automation/actions/workflows/287633364
```

Expect `state: active`, then observe a real PR or manually dispatched run. Preserve required audit
and Chromium gates. Exact-main validation after owner merge remains a separate acceptance step.

## GitHub Actions pin runbook (CODEX-08)

Every `uses:` in [.github/workflows/ci.yml](../.github/workflows/ci.yml),
[.github/workflows/bake.yml](../.github/workflows/bake.yml) and
[.github/workflows/dependency-audit.yml](../.github/workflows/dependency-audit.yml) is pinned to a
**full 40-character commit SHA** with a trailing `# vX.Y.Z` comment recording the human-readable
version it resolves to, enforced automatically by `test/unit/workflow-contract.test.ts`. A mutable
tag (`@v7`) lets the referenced code change with no repository diff; a SHA is immutable, so what CI
executes is exactly what was reviewed.

Currently pinned (Node 24 native releases, verified via `gh api` on `2026-12-26` under `MAG-MAINT-09`):

| Action | Version | SHA |
|---|---|---|
| `actions/checkout` | v7.0.1 | `3d3c42e5aac5ba805825da76410c181273ba90b1` |
| `actions/setup-node` | v7.2.0 | `8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce` |
| `actions/upload-artifact` | v7.0.2 | `cf430e030ddbb5b0abf93d22962f4752f3646cd9` |
| `actions/upload-pages-artifact` | v5.0.1 | `184611a949513b20f61dfa428290541c8711cfdf` |
| `actions/deploy-pages` | v5.0.1 | `368f82528645a54fb793d4d04e342629a3f51346` |
| `docker/login-action` | v4.8.0 | `8aa5831fb8d48d8f76594c7ddde61ae58019f550` |

**To refresh a pin** (quarterly, or when a security advisory or required feature forces it):

1. Pick the target release. Stay within the reviewed major unless a major bump is a deliberate,
   separately-reviewed change (e.g. `actions/checkout@v5` moves the action runtime to Node 24 and
   would clear the Node-20-action deprecation annotations — a behaviour change, not a pin refresh).
   List releases with `gh api repos/<owner>/<action>/releases --jq '.[].tag_name'`.
2. Resolve that tag to its commit SHA, dereferencing annotated tags to the underlying commit:

   ```bash
   TAG=v4.4.0; REPO=actions/checkout
   REF=$(gh api repos/$REPO/git/ref/tags/$TAG --jq '.object.sha')
   TYPE=$(gh api repos/$REPO/git/ref/tags/$TAG --jq '.object.type')
   [ "$TYPE" = tag ] && REF=$(gh api repos/$REPO/git/tags/$REF --jq '.object.sha')
   echo "$REPO@$TAG -> $REF"
   ```

3. Replace the SHA **and** update the trailing `# vX.Y.Z` comment together — a stale comment is worse
   than none. Update the table above.
4. Open the change as a normal branch + PR; the required Chromium gate re-runs every pinned action,
   proving the new SHA works before merge.

Dependabot's `github-actions` ecosystem, if later enabled, keeps SHA pins current automatically and
rewrites the version comment for you — the manual runbook above is the fallback until then.
