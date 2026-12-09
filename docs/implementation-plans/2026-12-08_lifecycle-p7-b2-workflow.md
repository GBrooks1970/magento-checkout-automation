---
version: 1
created: 2026-12-08T20:35Z
updated: 2026-12-09T15:31Z
project: magento-checkout-automation
type: implementation-plan
item: LIFECYCLE-P7-B2
status: implemented
approved: "2026-12-08"
approved-by: project owner
merge-authority: owner
delivered: "2026-12-09"
delivered-by: Codex under project owner authority
pull-request: https://github.com/GBrooks1970/magento-checkout-automation/pull/74
merge-commit: 8d48e2ec18be4ad777ff8b06d0fca569c0a538af
language: en-GB
---

# Magento Checkout development workflow

## Goal and scope

A contributor with one checkout must be able to find the current decision,
verify a change and identify the next permitted action. Keep the existing
project status, specifications, pins, CI and product behaviour. This approval
covers documentation only. It does not reopen product work.

Maintenance is complete. MAG-MAINT-03 and MAG-MAINT-04 remain candidates.
Use the [architecture](../architecture.md), [QA strategy](../qa-strategy.md),
[decisions](../adr/) and [audit policy](../dependency-audit-policy.md).

## Design and order

1. Commit this local edition and its [index](_index.md) before implementation.
   Preserve earlier rows and creation evidence.
2. Add Development Workflow to the [README](../../README.md). Link the
   [backlog](../backlog.md), decisions, checks and handover evidence. Keep
   local rules there to preserve the existing order of authority for gates.
3. Adapt the [plan template](../templates/implementation-plan.template.md).
   Explain exemptions, version approval, stop decisions, revision history,
   verification, rollback and delivery. Keep confidential decisions private.

## Verification

Check each new link against an isolated Git tree with exact spelling. Remove
the workflow heading and break the index link separately. Require both failures
and both repairs. Rehearse an indexed proposal and a linked replacement.
Missing or superseded authority must stop new, resumed and delegated work
without implementation edits. Check metadata, privacy, history and whitespace.

Run `npm ci` and `npm run verify` for types, units, the policy audit and the
default and smoke dry runs. A dry run cannot establish checkout behaviour.

Follow [Running the suite](../../README.md#running-the-suite) on an isolated stack. Check
Docker storage, image availability and the pinned Compose overlay first.
Require readiness, the Chromium suite and populated Serenity reports. Check
that preflight actually enabled the suite. Record Firefox and WebKit results
separately on main. Both are exploratory. Leave image baking out of routine
verification. Tear down only the stack created for the check.

Where local prerequisites are missing, record the block and inspect equivalent
steps on the PR and merged revisions. Hold any uncovered requirement.

## Delivery and rollback

Submit a draft PR. Verify main CI, applicable Pages content and navigation
after the owner's merge decision. Record results, revisions and differences
in Outcome and update the index through review. Withdraw an unmerged draft
or revert guidance through review. Preserve the decision and valid navigation,
explain the reversal and repeat verification.

## Owner authorisation

The project owner approved version 1 for this scope on 8 December 2026.
This local edition was recorded afterwards. The maintainer holds the original
decision. Request it if authority is unclear. Each merge requires a separate
owner decision. Present material changes in a linked revision for fresh approval.

## Outcome

### 8 December 2026

Local approval record `193fde9`.

Blocked by the existing high severity minimatch advisory GHSA-cf2h-pxjq-68xw.
The locked tree resolves Cucumber 12.9.0 through glob 14.0.2 to minimatch
11.0.5. On Node 24.21.0 verification passed types and 20 unit tests, then
failed the policy audit. Both dry runs passed separately with 12 default
and seven smoke scenarios. No dependency or audit rule changed.

Docker was unavailable locally. Check actual CI execution and hold delivery
for the audit, stack, owner merge decision and main evidence.

### 9 December 2026 · Audit hold cleared

The owner authorised merging the repair first and this workflow second,
subject to the approved checks. The maintainer holds the original decision.
The first merge integrated [PR 75](https://github.com/GBrooks1970/magento-checkout-automation/pull/75)
at 15:07:50 UTC as `9bfb866`. The [repair plan](2026-12-09_mag-maint-05-audit-repair.md)
records the scoped dependency change. The earlier local Docker observation
used the wrong host path. The engine and storage were available. The live
checks ran in the isolated CI store.

  - **Local verification.** A clean export of the merge passed the locked
    install, full audit with zero findings, policy audit and verification.
    All 20 units passed. Default and smoke matched the original selections
    of 12 and seven scenarios respectively.
  - **Main.** [Run 48332402863](https://github.com/GBrooks1970/magento-checkout-automation/actions/runs/48332402863)
    passed the required audit and Chromium checks, the ten-file report
    guard, rendering, upload, teardown and deployment. Chromium and
    exploratory Firefox each passed 12 of 12.
  - **WebKit.** Nine of 12 passed. Two product navigations were compromised
    by an internal browser error and a timeout. One quantity input timed out.
    The [previous main run](https://github.com/GBrooks1970/magento-checkout-automation/actions/runs/43091976150)
    had one internal navigation error and 11 passes. The affected scenarios
    differ. Discovery and step text are unchanged. Cause remains uncertain.
    Record the next observation under the existing exploratory policy.
  - **Publication.** Deployment `8413672422` points to the repair merge.
    The live index and two linked reports returned HTTP 200 and matched
    artefact `16300277486` byte for byte.

After these checks, main was merged into the workflow branch. Both index
rows and the original creation time are preserved. Check this refreshed
diff, run PR gates, then verify the second merge and record delivery
separately. The two parked maintenance candidates remain unauthorised.

### 9 December 2026 · Workflow accepted

Codex merged [PR 74](https://github.com/GBrooks1970/magento-checkout-automation/pull/74) at 15:22:45 UTC under the owner's ordered
merge decision. Main `8d48e2e` has the reviewed tree from `8b220be`. Only the
README, template, plan and index differ from the verified repair.

  - **PR checks.** The [refreshed run](https://github.com/GBrooks1970/magento-checkout-automation/actions/runs/48334303954)
    passed the audit and all 20 units. Chromium passed 12/12 in 1 minute
    29.960 seconds. Deployment and exploratory browsers ran on main.
    The earlier failed audit remains in the history above.
  - **Main checks.** [Run 48335539543](https://github.com/GBrooks1970/magento-checkout-automation/actions/runs/48335539543) found zero vulnerabilities and
    passed all 20 units and 12 required Chromium cases. Chromium took
    1 minute 54.535 seconds on main. Both runs passed image preflight,
    isolated readiness, warm-up, the ten-file report guard, rendering,
    upload and teardown.
  - **Exploratory browsers.** Firefox passed 12/12. WebKit passed 11/12.
    The three earlier failures did not recur. After the test clicked Delete,
    the empty-cart message did not appear within 45 seconds. A similar
    cart removal timeout occurred in November. The cause remains uncertain.
    The WebKit job failed. Its report guard and teardown passed. The
    exploratory policy allowed the workflow to pass. Only Chromium
    uploads the published report.
  - **Publication.** Deployment `8414114123` identified the workflow merge.
    The [live index](https://gbrooks1970.github.io/magento-checkout-automation/)
    and two linked pages returned HTTP 200 and matched artefact `16302276530`
    byte for byte. The index showed 12 passing cases across four features.
  - **Local checks.** Fresh exports of the refreshed branch and merge passed
    `npm ci`, both audit checks and `npm run verify` (25.063 and 26.066
    seconds respectively for verification). Both matched the original
    default 12 scenarios and 94 steps and smoke seven scenarios and 43 steps,
    including tags and order.
  - **Standalone use.** On each export 35 references resolved with exact
    spelling. Removing the heading and breaking the index link each failed
    the check. Both repairs passed. The original proposal and replacement
    exercise used disposable fixtures and manual review. No independent
    agent exercise ran. The approved designs and earlier records are intact.

The project returns to rest. Review these records separately. Keep the
two candidates parked and monitor WebKit under the existing policy.
