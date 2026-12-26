import { Interaction } from '@serenity-js/core';
import { PlaywrightPage } from '@serenity-js/playwright';
import { waitFor } from '../config/wait-durations';

/**
 * Magento delegates `data-post` clicks (such as the cart-item delete link)
 * through jQuery's `mage-dataPost` widget attached to `document`. Waiting for
 * that widget before clicking avoids a race where clicking an uninitialised
 * delete link does nothing (Review Risk 2 / Risk 9).
 */
export const WaitForCartPostHandler = () =>
    Interaction.where('#actor waits for Magento to initialise cart post actions', async actor => {
        const pageModel = await actor.answer(PlaywrightPage.current());
        const page = await pageModel.nativePage();
        await page.waitForFunction(
            () => {
                const w = globalThis as unknown as {
                    jQuery?: { data?: (target: unknown, key: string) => unknown };
                    document?: unknown;
                };
                return Boolean(w.jQuery?.data && w.document && w.jQuery.data(w.document, 'mage-dataPost'));
            },
            undefined,
            { timeout: waitFor.asynchronousUpdate.inMilliseconds() },
        );
    });
