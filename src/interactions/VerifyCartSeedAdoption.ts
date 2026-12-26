import { Interaction } from '@serenity-js/core';
import { PlaywrightPage } from '@serenity-js/playwright';
import { waitFor } from '../config/wait-durations';

export interface CartSeedAdoptionResult {
    ok: true;
    quote_id?: number;
    items_qty?: number;
}

/**
 * Pure validator for the `Portfolio_CartSeed` adopt endpoint response
 * (`GET /cartseed/cart/adopt?id=<maskedId>`). Fails fast with actionable
 * diagnostics when the fixture flag (`cartseed/general/active`) is disabled
 * (HTTP 404 HTML) or when the quote cannot be adopted (HTTP 400/404 JSON
 * `{ "ok": false, "error": "..." }`) (Review Risk 4).
 */
export function assertCartSeedAdoptionResponse(
    status: number,
    bodyText: string,
    adoptUrl = '/cartseed/cart/adopt',
): CartSeedAdoptionResult {
    const snippet = bodyText.trim().slice(0, 200);
    if (status < 200 || status >= 300) {
        throw new Error(
            `Portfolio_CartSeed adoption failed at ${adoptUrl} (HTTP ${status}). ` +
            'Confirm the Portfolio_CartSeed module is enabled and cartseed/general/active = 1 on the test store. ' +
            `Response snippet: ${snippet || '(empty body)'}`,
        );
    }

    let parsed: unknown;
    try {
        parsed = JSON.parse(bodyText);
    } catch {
        throw new Error(
            `Portfolio_CartSeed adoption at ${adoptUrl} returned HTTP ${status} with non-JSON body. ` +
            `Expected {"ok":true,...}, received: ${snippet || '(empty body)'}`,
        );
    }

    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
        throw new Error(
            `Portfolio_CartSeed adoption at ${adoptUrl} returned unexpected JSON shape: ${snippet}`,
        );
    }

    const record = parsed as Record<string, unknown>;
    if (record.ok !== true) {
        const detail = typeof record.error === 'string' ? record.error : snippet;
        throw new Error(
            `Portfolio_CartSeed adoption at ${adoptUrl} reported failure (ok !== true): ${detail}`,
        );
    }

    return {
        ok: true,
        quote_id: typeof record.quote_id === 'number' ? record.quote_id : undefined,
        items_qty: typeof record.items_qty === 'number' ? record.items_qty : undefined,
    };
}

/**
 * Navigates the browser to the `Portfolio_CartSeed` adopt endpoint so Magento
 * binds the API-seeded quote to the browser's `PHPSESSID` session cookie, and
 * verifies the HTTP 200 `{ ok: true }` contract before continuing.
 */
export const VerifyCartSeedAdoption = {
    at: (adoptUrl: string) =>
        Interaction.where('#actor adopts the seeded guest cart and verifies the fixture response', async actor => {
            const pageModel = await actor.answer(PlaywrightPage.current());
            const page = await pageModel.nativePage();
            const response = await page.goto(adoptUrl, {
                waitUntil: 'domcontentloaded',
                timeout: waitFor.asynchronousUpdate.inMilliseconds(),
            });

            if (!response) {
                throw new Error(
                    `Portfolio_CartSeed adoption navigation to ${adoptUrl} produced no HTTP response.`,
                );
            }

            const bodyText = await response.text();
            assertCartSeedAdoptionResponse(response.status(), bodyText, adoptUrl);
        }),
};
