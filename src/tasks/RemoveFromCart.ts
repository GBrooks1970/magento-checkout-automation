import { Task, Wait } from '@serenity-js/core';
import { isPresent, not } from '@serenity-js/assertions';
import { Click, Navigate, isVisible } from '@serenity-js/web';
import { CartPage } from '../interactions/CartPage';
import { WaitForCartPostHandler } from '../interactions/WaitForCartPostHandler';
import { waitFor } from '../config/wait-durations';

export const RemoveFromCart = {
    product: (productName: string) =>
        Task.where(`#actor removes "${productName}" from their cart`,
            Navigate.to(CartPage.url()),
            Wait.upTo(waitFor.asynchronousUpdate).until(CartPage.deleteButtonFor(productName), isVisible()),
            WaitForCartPostHandler(),
            Click.on(CartPage.deleteButtonFor(productName)),
            // Wait for the removed product's row delete control to leave the DOM
            // (using the engine-aware `waitFor.asynchronousUpdate` ceiling, 25-45 s),
            // keeping RemoveFromCart reusable for multi-item carts while leaving
            // empty-cart verification in `Then my cart should be empty` (Review Risk 2).
            Wait.upTo(waitFor.asynchronousUpdate).until(CartPage.deleteButtonFor(productName), not(isPresent())),
        ),
};
