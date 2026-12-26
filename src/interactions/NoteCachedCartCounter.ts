import { Interaction } from '@serenity-js/core';
import { CartItemCount } from '../questions/CartItemCount';

/**
 * Soft observability signal (review R-08 / Risk 9): notes what the asynchronous
 * Knockout header cart counter shows before reading the authoritative
 * server-rendered cart rows. Writes to stderr so it never contaminates
 * Cucumber's single stdout formatter slot.
 */
export const NoteCachedCartCounter = (expectedCount: number) =>
    Interaction.where('#actor notes the cached cart counter (soft signal)', async actor => {
        try {
            const observed = await actor.answer(CartItemCount());
            if (observed.trim() !== String(expectedCount)) {
                console.warn(
                    `[R-08 soft signal] cached header cart counter read "${observed}" ` +
                    `where ${expectedCount} was expected — the customer-data refresh race is live on ` +
                    'this run (not a failure: the authoritative cart-row assertion follows).',
                );
            }
        } catch (error) {
            console.warn(
                '[R-08 soft signal] cached cart counter could not be read ' +
                `(${error instanceof Error ? error.message : String(error)}) — counter not rendered ` +
                'yet (not a failure: the authoritative cart-row assertion follows).',
            );
        }
    });
