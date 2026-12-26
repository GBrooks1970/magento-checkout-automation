import { Interaction, Task, type PerformsActivities } from '@serenity-js/core';
import { MagentoApi } from '../api/MagentoApiClient';
import { AdoptSeededCart } from './AdoptSeededCart';

class SeedGuestCartTask extends Task {
    constructor(
        private readonly productName: string,
        private readonly quantity: number,
    ) {
        super(`#actor seeds "${productName}" (quantity ${quantity}) into a guest cart via the REST API`);
    }

    async performAs(actor: PerformsActivities): Promise<void> {
        let maskedCartId = '';
        await actor.attemptsTo(
            Interaction.where(
                `#actor creates and populates a guest cart with ${this.quantity} x "${this.productName}" via the Magento REST API`,
                async () => {
                    const sku = await MagentoApi.skuForProduct(this.productName);
                    maskedCartId = await MagentoApi.createGuestCart();
                    await MagentoApi.addItemToGuestCart(maskedCartId, sku, this.quantity);
                },
            ),
        );
        await actor.attemptsTo(AdoptSeededCart.withId(maskedCartId));
    }
}

/**
 * Seeds a guest cart via Magento REST V1 (`GET /products`, `POST /guest-carts`,
 * `POST /guest-carts/{id}/items`) and binds the quote to the browser session
 * via `AdoptSeededCart` (ADR-0006 / Review Risk 4).
 *
 * Encapsulated as a Serenity Task so `src/step-definitions/background.steps.ts`
 * stays thin Screenplay glue and the REST seeding steps appear explicitly in
 * Serenity living documentation.
 */
export const SeedGuestCart = {
    with: (productName: string, quantity: number): Task =>
        new SeedGuestCartTask(productName, quantity),
};
