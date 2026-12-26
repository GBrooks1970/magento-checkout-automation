import { Task, Wait } from '@serenity-js/core';
import { equals } from '@serenity-js/assertions';
import { Clear, Enter, Navigate, Value, isVisible } from '@serenity-js/web';
import { CartPage } from '../interactions/CartPage';
import { SubmitCartQuantityUpdate } from '../interactions/SubmitCartQuantityUpdate';
import { waitFor } from '../config/wait-durations';

export const UpdateCartQuantity = {
    of: (productName: string, to: number) =>
        Task.where(`#actor updates the quantity of "${productName}" to ${to}`,
            Navigate.to(CartPage.url()),
            Wait.upTo(waitFor.asynchronousUpdate).until(CartPage.quantityInputFor(productName), isVisible()),
            Clear.theValueOf(CartPage.quantityInputFor(productName)),
            Enter.theValue(String(to)).into(CartPage.quantityInputFor(productName)),
            // Wait for the `/checkout/cart/updatePost` POST response AND the
            // resulting full-page reload to settle before asserting the updated
            // subtotal/quantity, eliminating the pre-reload stale-DOM race (Review Risk 2).
            SubmitCartQuantityUpdate.andWaitForReload(),
            Wait.upTo(waitFor.asynchronousUpdate).until(CartPage.subtotal, isVisible()),
            Wait.upTo(waitFor.asynchronousUpdate).until(
                Value.of(CartPage.quantityInputFor(productName)),
                equals(String(to)),
            ),
        ),
};
