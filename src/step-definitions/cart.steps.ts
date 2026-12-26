import { When, Then } from '@cucumber/cucumber';
import { actorCalled, Wait } from '@serenity-js/core';
import { Ensure, matches } from '@serenity-js/assertions';
import { Navigate, isVisible } from '@serenity-js/web';
import { UpdateCartQuantity } from '../tasks/UpdateCartQuantity';
import { RemoveFromCart } from '../tasks/RemoveFromCart';
import { VerifyCartQuantity } from '../tasks/VerifyCartQuantity';
import { CartSubtotal } from '../questions/CartSubtotal';
import { CartPage } from '../interactions/CartPage';
import { exactMoneyPattern } from '../config/money-match';
import { waitFor } from '../config/wait-durations';

When('I update the quantity of {string} to {int}', async (productName: string, quantity: number) => {
    await actorCalled('User').attemptsTo(
        UpdateCartQuantity.of(productName, quantity),
    );
});

When('I remove {string} from my cart', async (productName: string) => {
    await actorCalled('User').attemptsTo(
        RemoveFromCart.product(productName),
    );
});

// One definition for singular and plural (review R-08) — `item(s)` is Cucumber
// expression optional-text syntax, so "1 item" and "3 items" both bind here.
Then('my cart should contain {int} item(s)', async (expectedCount: number) => {
    await actorCalled('User').attemptsTo(
        VerifyCartQuantity.is(expectedCount),
    );
});

Then('the cart subtotal should be {string}', async (expectedSubtotal: string) => {
    // The subtotal lives on the cart page; some scenarios assert it straight after
    // adding from a product page, so view the cart before reading the total.
    // Boundary-safe matcher rejects substring false positives such as "$145.00" (Risk 3).
    await actorCalled('User').attemptsTo(
        Navigate.to(CartPage.url()),
        Wait.upTo(waitFor.asynchronousUpdate).until(CartPage.subtotal, isVisible()),
        Ensure.that(CartSubtotal(), matches(exactMoneyPattern(expectedSubtotal))),
    );
});

Then('my cart should be empty', async () => {
    await actorCalled('User').attemptsTo(
        Wait.upTo(waitFor.asynchronousUpdate).until(CartPage.emptyCartMessage, isVisible()),
        Ensure.that(CartPage.emptyCartMessage, isVisible()),
    );
});
