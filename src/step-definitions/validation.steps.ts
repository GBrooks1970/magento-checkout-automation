import { When, Then } from '@cucumber/cucumber';
import { actorCalled, Wait } from '@serenity-js/core';
import { Ensure, equals, includes, isPresent, not } from '@serenity-js/assertions';
import { Attribute, Page, isVisible } from '@serenity-js/web';
import { ProvideShippingDetails } from '../tasks/ProvideShippingDetails';
import { CheckoutPage } from '../interactions/CheckoutPage';
import { waitFor } from '../config/wait-durations';

When('I provide incomplete shipping details', async () => {
    await actorCalled('User').attemptsTo(
        ProvideShippingDetails.incomplete(),
    );
});

When('I provide shipping details with email {string}', async (email: string) => {
    await actorCalled('User').attemptsTo(
        ProvideShippingDetails.withEmail(email),
    );
});

Then('I should not be able to advance to payment', async () => {
    // Strengthened oracle (CODEX-02 / Review Risk 3). The payment section is
    // `display:none` until the shipping step completes, so a bare `not(isVisible())`
    // check alone is weak. Wait for the Knockout loading mask to clear, then prove
    // the browser stayed on `/checkout` with the `#shipping` step active/present
    // and `#customer-email` still mounted while `#payment` never became visible.
    // (Empty address fields do not receive `aria-invalid` on live Magento 2.4.8;
    // the invalid-email scenario asserts `aria-invalid="true"` in its own step.)
    await actorCalled('User').attemptsTo(
        Wait.upTo(waitFor.responsiveUi).until(CheckoutPage.checkoutLoader, not(isVisible())),
        Ensure.that(Page.current().url().pathname, includes('/checkout')),
        Ensure.that(CheckoutPage.shippingStep, isPresent()),
        Ensure.that(CheckoutPage.emailInput, isPresent()),
        Ensure.that(CheckoutPage.paymentSection, not(isVisible())),
    );
});

Then('the email field should be flagged as invalid', async () => {
    // Assert the email field's `aria-invalid="true"` attribute — a stable signal read
    // directly from the DOM. Visibility-based checks are unreliable here: after submit
    // the Knockout.js `blockLoader` overlays the fieldset, and Serenity's isVisible() is
    // occlusion-aware, so it reports the (genuinely rendered) field as not visible. The
    // attribute value is unaffected by the overlay. See backlog #10.
    await actorCalled('User').attemptsTo(
        Wait.upTo(waitFor.responsiveUi).until(
            Attribute.called('aria-invalid').of(CheckoutPage.emailInput),
            equals('true'),
        ),
    );
});
