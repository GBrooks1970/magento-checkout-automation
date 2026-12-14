# Code Review: magento-checkout-automation

**Reviewer:** AI assistant (Antigravity Gemini 4)
**Date:** 2026-12-13T14:47Z
**Reviewed Commit:** `main` @ `fa88bb1` (clean working tree)
**Scope:** Full repository comprehensive code review (executable specifications, Screenplay TypeScript implementation, unit tests, Magento PHP test-fixture modules, Docker/CI pipelines, dependency/security/licence pass, and documentation reconciliation against `docs/backlog.md` v19)

---

## Table of Contents

1. [Executive Summary](01_EXECUTIVE_SUMMARY.md) - High-level verdict on design quality, code quality, main highlights, pedagogical value, and Docker-free validation results.
2. [Risks and Issues](02_RISKS_AND_ISSUES.md) - Nine prioritised findings (1 HIGH, 6 MEDIUM, 2 LOW) with exact file paths, line numbers, code evidence, backlog cross-references, impact analysis, and remediation strategies.
3. [Project Review: magento-checkout-automation](03_PROJECT_REVIEWS/PROJECT_001_magento-checkout-automation.md) - Single-repository deep review covering Screenplay architecture, runtime lifecycle, test isolation, waits, API/auth assumptions, deferred/planned coverage, CI/Docker infrastructure, and dependency/security/licence checks.
4. [Cross-Project Analysis](04_CROSS_PROJECT_ANALYSIS.md) - Cross-cutting internal analysis across specifications, Screenplay layers, fixture modules, CI/Docker infrastructure, logging, documentation, and test coverage metrics.
5. [Recommendations](05_RECOMMENDATIONS.md) - Prioritised refactors, immediate next steps, future project ideas, and recorded unattended questions for owner decision.
6. [Architecture Assessment](06_ARCHITECTURE_ASSESSMENT.md) - Evaluation against the Test Pyramid, SOLID, KISS, YAGNI, REST + OpenAPI, ISTQB test design techniques, and pedagogical commenting standards.
7. [Migration Plans](07_MIGRATION_PLANS.md) - Actionable plans for Single Source of Truth (features and verification counts), Docker Compose local development reproducibility, and GitHub Actions CI/CD hardening.
8. [Annex: Empirical Metrics and Audit Ledger](ANNEX/METRICS.md) - Captured command outputs, repository metrics, outdated dependency inventory, security/licence checklist, and documentation alignment matrix against `docs/backlog.md` v19.

---

## Structure Summary

This review follows the single-repository customisation of the shared portfolio code-review template. `03_PROJECT_REVIEWS/` holds a single file (`PROJECT_001_magento-checkout-automation.md`), while `04_CROSS_PROJECT_ANALYSIS.md` examines cross-cutting alignment across the repository's internal subsystems (Gherkin specs, Serenity/JS Screenplay suite, `node:test` policy units, Magento PHP test-fixture modules, Docker Compose definitions, GitHub Actions workflows, and Markdown documentation). `docs/backlog.md` (v19, dated 2026-12-13) is treated as the canonical source of current project state, and every discrepancy between other repository documents and the backlog is called out explicitly.

Validation executed locally was strictly Docker-free per review scope (`npm run verify`, `npm audit`, and `npm outdated` on Node `v24.18.0` / npm `11.16.0`). Live Dockerised Magento E2E execution (`npm test` / `npm run test:smoke` / `npm run test:report`) and GitHub Actions remote state were not executed locally and are clearly marked as unverified locally or cited from tracked repository records.

---

## Key Findings

- **Risk 1 (HIGH) - CI fast-check omissions and untested/imprecise verdict guards:** The fast `audit` job in [.github/workflows/ci.yml](.github/workflows/ci.yml) (lines 193-214) omits `npx tsc --noEmit` and Cucumber dry-runs (contradicting [docs/qa-strategy.md](docs/qa-strategy.md) lines 38-45); the loopback check (lines 149-158) only verifies that `host_ip: 127.0.0.1` appears once rather than on every published port; `deploy-pages` (lines 504-512) still triggers even if `serenity-guard` skips artefact upload; and the inline CI guards plus fail-open [scripts/audit-ci.mjs](scripts/audit-ci.mjs) lack negative-control tests (extending backlog candidates `MAG-MAINT-03`, `MAG-MAINT-06`, `MAG-MAINT-07`, and `MAG-MAINT-08`).
- **Risk 2 (MEDIUM) - Cart synchronisation race, hardcoded single-item removal, and unresolved WebKit cart-removal timeout:** [src/tasks/UpdateCartQuantity.ts](src/tasks/UpdateCartQuantity.ts) (lines 13-19) waits for `CartPage.subtotal` visibility immediately after clicking Update Cart, which can satisfy on the stale pre-reload DOM; [src/tasks/RemoveFromCart.ts](src/tasks/RemoveFromCart.ts) (lines 20-31) unconditionally waits for `CartPage.emptyCartMessage` (breaking multi-item reuse and matching the unresolved 45 s WebKit timeout recorded in [docs/backlog.md](docs/backlog.md) lines 198-204); and the CI `magento.test` loopback workaround for WebKit is undocumented for local runs.
- **Risk 3 (MEDIUM) - Weakened UI assertion oracles across validation, confirmation, decline, and subtotal checks:** [src/step-definitions/validation.steps.ts](src/step-definitions/validation.steps.ts) (lines 21-37) allows `not(isVisible())` on `.loading-mask` and `.checkout-payment-method` to pass on frame 0 when no loader appears; [src/step-definitions/checkout.steps.ts](src/step-definitions/checkout.steps.ts) (lines 64-68, 107-115) checks only element visibility for order number and post-decline cart integrity without checking text/items; and `includes(expectedSubtotal)` accepts substring false positives.
- **Risk 4 (MEDIUM) - Unvalidated API/fixture responses, raw `fetch()` without timeouts, and Screenplay layer leakage:** [src/api/MagentoApiClient.ts](src/api/MagentoApiClient.ts) (lines 82-169) uses timeout-free raw `fetch()` with compile-time casts (`MAG-MAINT-04`) outside `CallAnApi`; [src/step-definitions/background.steps.ts](src/step-definitions/background.steps.ts) (lines 30-38) runs three raw API calls directly in Cucumber glue; and [src/tasks/AdoptSeededCart.ts](src/tasks/AdoptSeededCart.ts) (lines 18-22) ignores the JSON/HTTP response from `Portfolio_CartSeed`.
- **Risk 5 (MEDIUM) - Unpinned CI Node version, floating sidecar container tags, and growing override/toolchain lag:** [.github/workflows/ci.yml](.github/workflows/ci.yml) (lines 204, 261) uses `node-version-file: 'package.json'` with unbounded `engines.node: ">=20"`, four of six CI runtime containers in [docker-compose.yml](docker-compose.yml) use mutable tags rather than `@sha256:` digests, and 13 direct devDependencies trail latest behind three `overrides`.
- **Risk 6 (MEDIUM) - Documentation drift and direct contradictions with `docs/backlog.md` v19:** [README.md](README.md) (lines 17-18) lists only 2 maintenance candidates while [docs/backlog.md](docs/backlog.md) v19 records 5; [docs/qa-strategy.md](docs/qa-strategy.md) (lines 156-157) prescribes a single-feature CLI invocation that [cucumber.js](cucumber.js) explicitly warns does not work; [docs/screenplay-guide.md](docs/screenplay-guide.md) and [docs/architecture.md](docs/architecture.md) misdescribe `CartItemCount()` and `CartTotalQuantity()`; and [CHANGELOG.md](CHANGELOG.md) is five months stale.
- **Risk 7 (MEDIUM) - Local `docs/reports/` artefact accumulation and dry-run pollution:** Empirical check found 1,712 files (1,030 JSON, 681 PNG, 55.24 MB) accumulated in `docs/reports/` because neither `npm run verify` dry-runs nor `npm test` cleans prior artefacts.

---

## Navigation Guide

- **Hiring managers and technical leads:** Start with [Executive Summary](01_EXECUTIVE_SUMMARY.md) and [Architecture Assessment](06_ARCHITECTURE_ASSESSMENT.md) for the portfolio-credibility verdict and architectural evaluation.
- **Maintainers triaging work:** Read [Risks and Issues](02_RISKS_AND_ISSUES.md) alongside [Recommendations](05_RECOMMENDATIONS.md) and the backlog alignment tables in [Cross-Project Analysis](04_CROSS_PROJECT_ANALYSIS.md) and [Annex: Empirical Metrics and Audit Ledger](ANNEX/METRICS.md).
- **Engineers planning improvements:** Use [Project Review](03_PROJECT_REVIEWS/PROJECT_001_magento-checkout-automation.md) for component-level context and [Migration Plans](07_MIGRATION_PLANS.md) for phased execution steps.

### Cross-References

- CI gate gaps and fail-open scripts: [Risk 1](02_RISKS_AND_ISSUES.md#risk-1-high-ci-fast-check-job-omits-typescript-compilation-and-dry-run-discovery-while-verdict-guards-lack-negative-controls-and-fail-closed-precision) <-> [Migration Plan 3](07_MIGRATION_PLANS.md#3-github-actions--workflow-hardening-and-current-status) <-> [Metrics Annex](ANNEX/METRICS.md)
- Synchronisation, isolation, and oracles: [Risk 2](02_RISKS_AND_ISSUES.md#risk-2-medium-checkout-and-cart-task-synchronisation-races-hardcoded-single-item-removal-assumption-and-unresolved-webkit-cart-removal-failures) + [Risk 3](02_RISKS_AND_ISSUES.md#risk-3-medium-weakened-ui-assertion-oracles-in-validation-order-confirmation-payment-decline-and-subtotal-checks) <-> [Project Review](03_PROJECT_REVIEWS/PROJECT_001_magento-checkout-automation.md)
- API contract, Screenplay boundaries, and PHP fixtures: [Risk 4](02_RISKS_AND_ISSUES.md#risk-4-medium-unvalidated-api-and-fixture-responses-raw-fetch-without-timeouts-and-screenplay-layer-leakage-in-cart-seeding) <-> [Cross-Project Analysis](04_CROSS_PROJECT_ANALYSIS.md) <-> [Architecture Assessment](06_ARCHITECTURE_ASSESSMENT.md)
- Documentation drift vs canonical backlog: [Risk 6](02_RISKS_AND_ISSUES.md#risk-6-medium-documentation-drift-and-direct-contradictions-against-docsbacklogmd-v19-and-live-code) <-> [Documentation Alignment Matrix](ANNEX/METRICS.md#documentation-alignment-matrix-against-docsbacklogmd-v19)

---

[Next: Executive Summary ->](01_EXECUTIVE_SUMMARY.md)
