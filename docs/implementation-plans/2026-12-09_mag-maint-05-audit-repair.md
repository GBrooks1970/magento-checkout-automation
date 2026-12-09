---
version: 1
created: 2026-12-09T14:25Z
updated: 2026-12-09T15:31Z
project: magento-checkout-automation
type: implementation-plan
item: MAG-MAINT-05
status: implemented
approved: "2026-12-09"
approved-by: project owner
merge-authority: owner
delivered: "2026-12-09"
delivered-by: Codex under project owner authority
pull-request: https://github.com/GBrooks1970/magento-checkout-automation/pull/75
merge-commit: 9bfb866a34390f102bc8ca888ce19825740adfce
language: en-GB
---

# MAG-MAINT-05 v1 · Repair the checkout dependency audit

**Decision requested.** Approve a separate maintenance PR from main. Change
the existing Cucumber override to `glob@14.0.9` and lock its dependency to
`minimatch@11.0.12` through normal npm resolution. Keep the audit policy
intact. After the repair passes on main, bring main into the held
[workflow PR 74](https://github.com/GBrooks1970/magento-checkout-automation/pull/74)
and test it again. The owner decides each merge separately.

## Evidence gathered before planning

On 9 December 2026 main was `61a0774`. PR 74 at `f4cfee6` changes four
documentation files. Both use the same manifest, lock and audit script.
[PR CI](https://github.com/GBrooks1970/magento-checkout-automation/actions/runs/48156477160)
passed the Chromium checkout suite and report checks but failed the audit.
A clean export of main reproduced the failure independently.

The [previous repair](2026-11-09_mag-maint-02-phase-3.md) pinned glob for
Cucumber 12.9.0. A later [high severity advisory](https://github.com/advisories/GHSA-cf2h-pxjq-68xw)
covers the locked minimatch 11.0.5. Long wildcard patterns can consume
quadratic CPU time. Cucumber discovers repository-controlled features and
step definitions. I found no shopper input reaching this matcher. Exposure
is primarily test tooling, including changes to repository inputs. The
[policy](../dependency-audit-policy.md) covers development dependencies.

### Disposable comparison

I exported main into ignored scratch directories. Node 24.21.0 and npm
11.19.1 produced these results. Counts are affected npm package entries.
Several entries can propagate from a single dependency.

| Resolution under Cucumber 12.9.0 | High | Moderate | Policy result |
|---|---:|---:|---|
| Existing glob 14.0.2 and minimatch 11.0.5 | 1 | 4 | Failed |
| Lock-only minimatch 11.0.12 with glob unchanged | 0 | 4 | Passed |
| Scoped glob 14.0.9 and resolved minimatch 11.0.12 | 0 | 0 | Passed |

All three had zero critical and low findings. The high advisory alone is
fixed in 11.0.7. Other findings cover [escaping](https://github.com/advisories/GHSA-c859-jr93-m5j4),
[cache retention](https://github.com/advisories/GHSA-hqmv-qgp3-jx75),
[glob expansion](https://github.com/advisories/GHSA-qxr8-q827-836c)
and [ignored paths](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g).
The recommended pair cleared the entire observed report with two changed
lock records. No new global override is needed.

After exploratory installs with lifecycle scripts disabled, I repeated the
candidate with normal `npm ci` and `npm run verify`. Both passed. TypeScript,
all 20 unit tests and the audit passed. Separate JSON dry runs matched the
original feature filenames, scenario names, lines and step text in order.

  - **Default** selected 12 scenarios and 94 steps.
  - **Smoke** selected seven scenarios and 43 steps.
  - **Live checkout** remains untested for this candidate. Dry runs skip execution.
    Docker and the designated local storage were unavailable.

## Design and alternatives

  - **Recommended** Keep the existing override limited to Cucumber 12.9.0.
    Glob 14.0.9 accepts minimatch ^11.0.8. The lock records the tested patch.
    Cucumber declares glob ^13.0.0, so the existing compatibility risk remains.
    Validate discovery, the single Serenity stdout formatter and real checkout.
  - **Smaller fallback** Refresh minimatch alone. This passes today's threshold
    but leaves four moderate entries to triage. Seek a revised decision first.
  - **Defer** Keep PR 74 blocked. A Cucumber major upgrade would need a separate
    adapter and runtime review. No audit exception, broad update or forced fix.

## Ordered implementation after explicit approval

1. Recheck main, PR 74, open work, the advisory set and current owner decision.
   Stop if the design or evidence has materially changed. Record the owner,
   UTC date, precise scope, version and merge authority. Keep private wording
   with the maintainer and publish only a project summary.
   Commit this authorised plan and [index](_index.md)
   first on a dedicated branch from current main. Recheck on resume or delegation.
2. In `package.json` change only `overrides["@cucumber/cucumber@12.9.0"].glob`
   from 14.0.2 to 14.0.9. Run `npm install --package-lock-only --ignore-scripts --no-audit`
   with the tested npm. Review `package-lock.json` including integrity and
   source URLs. Require only the glob and minimatch records to change at the
   tested versions. Stop on unexpected resolution or compatibility changes.
3. Preserve Axios, brace-expansion, Cucumber, Serenity, Playwright, runtime
   requirements, workflows, thresholds, tests, Docker images and store behaviour.
   Update the dated current state and override rationale in
   [dependency policy](../dependency-audit-policy.md) and the
   [backlog](../backlog.md). Retain historical outcomes. Record this as a
   separate maintenance item. Leave MAG-MAINT-03/04 and exploratory WebKit parked.
4. Run the checks below. Append commands, versions, evidence, gaps and next
   decisions here. Update index and backlog. Inspect the diff, whitespace,
   metadata and links. Push only the scoped branch and open a draft repair PR.
5. After an owner merge, verify exact main CI and published output. Only then
   merge current main into the PR 74 branch without rewriting history. Reconcile
   the shared index explicitly. Preserve its original creation stamp, both
   rows, prior versions and newest status. Refresh its blocked Outcome and
   index using actual evidence. Keep its workflow and template changes separate.
   Push the updated branch, inspect the PR diff and repeat required checks.
6. Request a distinct merge decision for PR 74. Verify that merge and Pages.
   Record SHAs, times, failures, skips and delivery through reviewed follow-ups.
   Count adoption only after its own checks pass. Return the project to rest.

## Verification and stop conditions

  - **Negative control** In an isolated copy use the original manifest and
    lock. Require a valid audit report naming the high minimatch advisory and
    exit 1 from `npm run audit:ci`. Repeat with the repair and require exit 0.
    If advisory data changes, explain the difference and use recorded input
    to check rejection. Never treat a registry warning as acceptance.
  - **Clean install** Run `npm ci`, `npm ls glob minimatch brace-expansion --all`,
    `npm audit --json`, `npm run audit:ci` and `npm run verify`. Require valid
    audit data, zero findings for the tested repair, clean types, 20 passing
    units and unchanged profile selections. Compare JSON in disposable runs
    using `cucumber-js --profile <profile> --dry-run --format json:<file>`.
    Keep normal reporting unchanged. Stop and triage new findings or drift.
  - **Integration** Use the existing [CI workflow](../../.github/workflows/ci.yml)
    on each PR and merge. Require audit, successful image preflight, isolated
    stack readiness, all 12 required Chromium scenarios, exactly ten populated
    Serenity JSON files (three example rows share a report), HTML rendering,
    upload and teardown. A skipped suite blocks acceptance. Record exploratory
    Firefox and WebKit separately on main. Investigate new regressions.
    Confirm the deployed report belongs to the merge and shows the expected
    outcomes. PR deployment skips are expected.
  - **Isolation** Prefer existing CI when local Docker is unavailable. Before
    local Docker use verify storage at `E:\_DockerData`, the pinned overlay and
    disposable target. Both profiles can mutate store state. Never use a shared
    or public store. Preserve existing volumes and remove only this run's stack.
    Hold if no equivalent evidence is available.

## Rollback

Before merge, withdraw the repair and keep PR 74 on hold. After merge, seek
a reviewed revert restoring the manifest and lock together. Preserve records,
document the reason, rerun verification and reopen the risk. The old lock can
restore the high finding. Keep dependent publication and adoption on hold.
If workflow adoption alone fails, retain a verified security repair.

## Decisions for the owner

  - **Repair** Approve the two tested package changes and evidence updates only?
  - **Verification** Accept existing isolated CI for Docker checks when local storage is unavailable?
  - **Publication** Authorise scoped commits, pushes, a draft repair PR, the later refresh of PR 74 and reviewed evidence updates?
  - **Control** Retain separate owner merge decisions and require a revised plan for material changes?

## Owner authorisation

The following is the public summary of the decision. The maintainer holds
the original wording privately.

> On 9 December 2026 the project owner approved MAG-MAINT-05 v1 in full.

  - Apply the two tested dependency changes and update the named records.
  - Use the existing isolated CI checks when local Docker storage is unavailable.
  - Publish the scoped repair for review. Refresh PR 74 only after the owner
    merges the repair and its main checks and published output pass.
  - The owner decides each merge. Seek new approval for any material revision.

## Outcome

### Planning baseline

Planning only. The candidate exists solely in disposable exports.

### 9 December 2026 · Local verification

Approval commit `d618c56` precedes the repair. Main was `61a0774` and
PR 74 remained at `f4cfee6`. The two revisions shared the original dependency
files and audit script. The public plan and index carry the planning stamps.
The public backlog and policy retain their established document format.

  - **Control.** In a clean main export, `npm ci` succeeded. The valid
    `npm audit --json` report listed one high and four moderate affected
    packages. Both the full audit and `npm run audit:ci` exited 1. The gate
    specifically rejected high severity minimatch.
  - **Resolution.** With Node 24.21.0 and npm 11.19.1, changed the scoped
    override and ran `npm install --package-lock-only --ignore-scripts --no-audit`.
    Only the glob and minimatch lock records changed. Their URLs and SHA-512
    integrity values matched npm registry metadata. The manifest and lock
    matched the tested proposal.
  - **Clean install.** After `npm ci`, `npm ls glob minimatch brace-expansion --all`
    confirmed Cucumber 12.9.0, glob 14.0.9, minimatch 11.0.12 and
    brace-expansion 5.0.12. Both audit commands exited 0. The full JSON
    report listed zero findings. No gate, threshold or exception changed.
  - **Verification.** In a separate export with the repaired dependency
    files, a fresh install and `npm run verify` passed. Verification took
    23.449 seconds. TypeScript passed, all 20 unit tests passed with zero
    skips, the audit passed and both Cucumber profiles completed discovery.
    Comparing separate dry-run JSON outputs with main gave identical ordered
    feature paths, scenario identifiers, names, lines, tags and steps.
    Default selected 12 scenarios and 94 steps. Smoke selected seven and 43.
  - **Remaining evidence.** The Docker CLI was available but the designated
    storage was absent. No local store was started. Require the isolated PR
    run, including the live Chromium suite and report guard. Recheck main,
    exploratory results and deployed reports after the owner's merge decision.
    Keep PR 74 on hold until those checks are complete.

### 9 December 2026 · PR verification and storage correction

  - **Storage correction.** The earlier checks looked for the drive used by
    a different workstation. The owner identified this host's data location.
    Docker Desktop settings, the WSL disk and a responding engine confirmed
    local storage was available. Neither pinned Magento image was cached.
    No local store was started. Use the verified host location for future
    checks. The machine mapping stays in private workspace guidance.
  - **Integration evidence.** [PR 75](https://github.com/GBrooks1970/magento-checkout-automation/pull/75)
    tested `16450e2` with main `61a0774` as `e6631db` in
    [run 48328285943](https://github.com/GBrooks1970/magento-checkout-automation/actions/runs/48328285943).
    The audit reported zero findings and all 20 unit tests passed. Image
    preflight, isolated store startup, readiness and warm-up passed.
    Chromium passed all 12 scenarios in 1 minute 37.863 seconds elapsed.
    The guard counted ten populated Serenity files. HTML generation,
    artefact upload and teardown passed.
  - **Next decision.** Recheck CI on the final records revision. Deployment
    and exploratory browsers await main. The owner retains the repair merge.
    Keep PR 74 unchanged until main and its published output are verified.

### 9 December 2026 · Repair accepted

The owner authorised both merges in order. Codex merged the repair at
15:07:50 UTC. The workflow stayed on hold until the main checks and
published report had been verified.

  - [Final PR run](https://github.com/GBrooks1970/magento-checkout-automation/actions/runs/48329984020) tested `d4d904d`.
    The audit found no vulnerabilities. All 20 units and all 12 Chromium
    scenarios passed. Deployment and exploratory browsers apply on main.
  - [Main run](https://github.com/GBrooks1970/magento-checkout-automation/actions/runs/48332402863) tested `9bfb866`. Both runs passed image preflight,
    isolated startup, readiness, warm-up, the ten-file Serenity guard,
    rendering, upload and teardown. Main passed the audit and all 20 units.
    Chromium passed 12/12 in 1 minute 32.020 seconds.
  - A clean main export passed the locked install and both audit checks.
    `npm run verify` passed in 34.443 seconds. Discovery matched the
    original selections. The policy has no exceptions.
  - Firefox passed 12/12. WebKit passed 9/12. See the
    [workflow comparison](2026-12-08_lifecycle-p7-b2-workflow.md#outcome)
    for the failures and the next observation. Both browsers remain exploratory.
  - Pages deployment `8413672422` identified this merge. The live index and
    two linked reports returned HTTP 200 and matched artefact `16300277486`
    byte for byte. [Workflow 74](https://github.com/GBrooks1970/magento-checkout-automation/pull/74) then passed its own checks and
    merged as `8d48e2e`. Maintenance is complete. The two candidates stay parked.
