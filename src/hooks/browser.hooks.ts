import { BeforeAll, Before, After, AfterAll, setDefaultTimeout } from '@cucumber/cucumber';
import { Cast, engage } from '@serenity-js/core';
import { BrowseTheWebWithPlaywright } from '@serenity-js/playwright';
import { CallAnApi } from '@serenity-js/rest';
import { chromium, firefox, webkit } from 'playwright';
import type { Browser, BrowserContext, BrowserType, Page } from 'playwright';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { BASE_URL } from '../serenity.config';
import { MagentoApi } from '../api/MagentoApiClient';
import { browserEngine, cucumberStepTimeoutMilliseconds } from '../config/wait-durations';
import { artifactSlug } from './artifact-slug';
import { scenarioFailed } from '../config/artifact-retention';
import { finaliseTracedScenario, resolveTraceOnFailure } from './trace-finalise';

// Cross-browser run matrix (backlog #14 / planning proposal 0003). BROWSER
// selects the Playwright engine: unset defaults to chromium (the required CI
// gate); an unrecognised value fails loudly at module import (`wait-durations.ts`)
// rather than silently falling back. Firefox and WebKit are additive, non-blocking
// CI matrix legs (see .github/workflows/ci.yml) and can also be run locally,
// e.g. `BROWSER=firefox npm run test:smoke`.
function resolveBrowserType(): BrowserType {
    switch (browserEngine()) {
        case 'chromium':
            return chromium;
        case 'firefox':
            return firefox;
        case 'webkit':
            return webkit;
    }
}

// Trace + video on failure (backlog #13 / planning proposal 0002), gated
// off-by-default behind TRACE=on-failure. When unset, `Before`/`After` take
// the branches below marked "(TRACE off)" — byte-for-byte the pre-existing
// code path, so there is zero overhead when off. Unrecognised non-empty TRACE
// values emit a stderr warning and fall back to OFF (Review Risk 8).
const traceOnFailure = resolveTraceOnFailure(process.env.TRACE);
const tracesDir = path.join('docs', 'reports', 'traces');
const videosDir = path.join('docs', 'reports', 'videos');

// Only set while TRACE=on-failure; the isolated context+page for the
// scenario currently in progress, so `After` can finalise it.
let tracedContext: BrowserContext | undefined;
let tracedPage: Page | undefined;

// Cucumber's step timeout must sit above chained Serenity waits. The selected
// ceiling follows the same engine-aware policy as those waits (backlog #15),
// preserving headroom for WebKit's slower checkout re-renders without imposing
// a fixed delay on successful steps.
setDefaultTimeout(cucumberStepTimeoutMilliseconds);

// The browser is launched once for the whole run and kept open:
//   - Default (TRACE off): Serenity/JS reuses one shared Playwright browser
//     context across scenarios, and `Before` resets its storage + cookies before
//     every scenario so guest carts never leak (backlog #10).
//   - TRACE=on-failure: `Before` creates a freshly isolated BrowserContext+Page
//     per scenario (`usingPage`) so Playwright can record per-scenario traces
//     and videos, and `After` finalises/closes that context inside try/finally.
//
// Do NOT move the browser launch back into `Before` and close it in `After`:
// launching and closing per scenario leaves scenarios 2+ bound to a closed
// browser ("Target page, context or browser has been closed"). See
// docs/implementation-logs/2026-06-02_live-smoke-test.md (§3.2) and backlog #8.
let browser: Browser;

BeforeAll(async () => {
    // Authenticate against the Magento REST API BEFORE launching Playwright so
    // credential, 2FA, or connectivity errors fail fast without spawning and
    // tearing down a browser process (Review Risk 8).
    await MagentoApi.authenticate();

    browser = await resolveBrowserType().launch({
        headless: (process.env.HEADLESS ?? 'true') === 'true',
    });

    if (traceOnFailure) {
        fs.mkdirSync(tracesDir, { recursive: true });
        fs.mkdirSync(videosDir, { recursive: true });
    }
});

// Enforce per-scenario isolation. A Magento guest cart is keyed on the session
// cookie, so state surviving into the next scenario lets carts ACCUMULATE across
// scenarios — observed against the clean Docker store as cart counts of 3 where 2
// was expected and 8 where 1 was expected (backlog #10).
//
// Cast.where is synchronous-only in Serenity/JS v3, so engagement stays in
// Before (per scenario) while the async launch lives in BeforeAll (once).
Before(async () => {
    if (traceOnFailure) {
        // Isolated path: fresh context+page per scenario, video+trace
        // capture always on, finalised (kept or discarded) in `After`. Does
        // NOT touch the shared-context reset logic below (TRACE off).
        tracedContext = await browser.newContext({ recordVideo: { dir: videosDir } });
        await tracedContext.tracing.start({ screenshots: true, snapshots: true });
        tracedPage = await tracedContext.newPage();

        engage(Cast.where(actor =>
            actor.whoCan(
                BrowseTheWebWithPlaywright.usingPage(tracedPage as Page),
                CallAnApi.at(BASE_URL),
            )
        ));
        return;
    }

    // TRACE off: the pre-existing shared-context reset path, unmodified.
    for (const context of browser.contexts()) {
        for (const page of context.pages()) {
            // 1. Clear the store-origin web storage while the page is still on it.
            //    Runs in the browser; reach storage via globalThis so this
            //    type-checks under the Node tsconfig (no DOM lib).
            await page.evaluate(() => {
                const w = globalThis as unknown as {
                    localStorage?: { clear(): void };
                    sessionStorage?: { clear(): void };
                };
                w.localStorage?.clear();
                w.sessionStorage?.clear();
            }).catch((err) => {
                // Expected when page has no accessible origin or is already navigating.
                if (process.env.DEBUG) {
                    console.warn(`[browser.hooks] web storage reset skipped: ${err instanceof Error ? err.message : String(err)}`);
                }
            });

            // 2. Park the page on about:blank to ABORT the previous scenario's
            //    in-flight requests before cookies are cleared. Magento re-sends
            //    `Set-Cookie: PHPSESSID=<same>` on every response, so a late
            //    async customer-data response landing AFTER clearCookies()
            //    re-installs the old session — the previous scenario's server-side
            //    cart then leaks into this one (observed in CI run 27295894167:
            //    count read 3 where 2 expected; the count survived a reload + 20 s
            //    poll, proving a server-side leak, not a stale client cache).
            await page.goto('about:blank', { waitUntil: 'domcontentloaded' }).catch(() => { /* page already closing */ });
        }

        // 3. Clear cookies LAST, once nothing can re-set them. Deliberately NOT
        //    wrapped in a swallowing catch: if the reset genuinely fails, fail
        //    THIS scenario loudly at Before rather than as a baffling cart-count
        //    mismatch three steps later.
        await context.clearCookies();
    }

    engage(Cast.where(actor =>
        actor.whoCan(
            BrowseTheWebWithPlaywright.using(browser),
            CallAnApi.at(BASE_URL),
        )
    ));
});

// Finalises the isolated context created in `Before` when TRACE=on-failure:
// wraps `context.tracing.stop(...)` inside `try/finally` so `context.close()`
// always executes (flushing video and preventing context leaks even if tracing
// stop fails — Review Risk 8). No-op when TRACE is unset.
After(async (testCase) => {
    if (!traceOnFailure || !tracedContext) {
        return;
    }

    const context = tracedContext;
    const page = tracedPage;
    tracedContext = undefined;
    tracedPage = undefined;

    await finaliseTracedScenario({
        context,
        video: page?.video() ?? null,
        failed: scenarioFailed(testCase.result?.status),
        slug: artifactSlug(testCase.pickle.name, testCase.testCaseStartedId),
        tracesDir,
        videosDir,
    });
});

AfterAll(async () => {
    if (browser) {
        await browser.close();
    }
});
