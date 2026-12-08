---
version: 1
created: 2026-12-08T20:35Z
updated: 2026-12-08T20:39Z
project: magento-checkout-automation
type: implementation-plan
item: LIFECYCLE-P7-B2
status: blocked
approved: "2026-12-08"
approved-by: project owner
merge-authority: owner
delivered: in-progress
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
