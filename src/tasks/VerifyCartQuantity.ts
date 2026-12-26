import { Task, Wait } from '@serenity-js/core';
import { equals } from '@serenity-js/assertions';
import { Navigate, isVisible } from '@serenity-js/web';
import { CartPage } from '../interactions/CartPage';
import { NoteCachedCartCounter } from '../interactions/NoteCachedCartCounter';
import { CartTotalQuantity } from '../questions/CartTotalQuantity';
import { waitFor } from '../config/wait-durations';

/**
 * Verifies the authoritative total cart quantity from the server-rendered cart
 * line items (backlog #15 / Review Risk 9). Logs the cached Knockout header
 * counter first as a non-failing soft signal (`NoteCachedCartCounter`) so any
 * customer-data cache lag stays visible without flaking a correct cart.
 */
export const VerifyCartQuantity = {
    is: (expectedCount: number) =>
        Task.where(`#actor verifies the cart contains ${expectedCount} item(s)`,
            NoteCachedCartCounter(expectedCount),
            Navigate.to(CartPage.url()),
            Wait.upTo(waitFor.complexRender).until(CartPage.subtotal, isVisible()),
            Wait.upTo(waitFor.complexRender).until(CartTotalQuantity(), equals(expectedCount)),
        ),
};
