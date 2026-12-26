/**
 * Currency-agnostic, boundary-safe money and order-number matchers (Review Risk 3).
 *
 * Replaces bare `includes(expectedSubtotal)` so currency prefixes (`$45.00`,
 * `€45.00`, `USD 45.00`) still match while numeric substring false positives
 * (`$145.00`, `$45.009`, `$1,045.00`) are rejected deterministically.
 */

export function escapeRegex(literal: string): string {
    return literal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function exactMoneyPattern(expectedAmount: string): RegExp {
    const trimmed = expectedAmount.trim();
    if (trimmed.length === 0) {
        throw new Error('Expected money amount must be a non-empty string.');
    }
    return new RegExp(`(?:^|[^\\d.,])${escapeRegex(trimmed)}(?=$|[^\\d])`);
}

/** Magento guest order increment IDs are non-empty numeric strings (e.g. "000000004"). */
export const ORDER_NUMBER_PATTERN = /^\d+$/;

/** Formatted monetary total inside the checkout Order Summary sidebar (e.g. "$45.00"). */
export const FORMATTED_MONEY_PATTERN = /\d+\.\d{2}/;
