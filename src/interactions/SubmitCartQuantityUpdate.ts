import { Interaction } from '@serenity-js/core';
import { PlaywrightPage } from '@serenity-js/playwright';
import { waitFor } from '../config/wait-durations';

/**
 * Clicks the cart page's "Update Cart" submit button and waits for BOTH the
 * `/checkout/cart/updatePost` POST response AND the resulting full-page
 * reload's `domcontentloaded` event to complete (Review Risk 2).
 *
 * A bare `Wait.until(CartPage.subtotal, isVisible())` after clicking Update
 * Cart can satisfy prematurely on the stale pre-reload DOM before the browser
 * starts navigating, racing subsequent steps. Pairing `waitForResponse` with
 * `waitForEvent('domcontentloaded')` guarantees the POST round-trip and fresh
 * document load have actually completed before assertions proceed.
 */
export const SubmitCartQuantityUpdate = {
    andWaitForReload: () =>
        Interaction.where('#actor submits the cart quantity update and waits for the reloaded cart', async actor => {
            const pageModel = await actor.answer(PlaywrightPage.current());
            const page = await pageModel.nativePage();
            const timeout = waitFor.asynchronousUpdate.inMilliseconds();

            const postResponsePromise = page.waitForResponse(
                response =>
                    response.request().method() === 'POST' &&
                    response.url().includes('/checkout/cart/updatePost'),
                { timeout },
            );
            const reloadPromise = page.waitForEvent('domcontentloaded', { timeout });

            await Promise.all([
                postResponsePromise,
                reloadPromise,
                page.locator('button[name="update_cart_action"]').click({ timeout }),
            ]);
        }),
};
