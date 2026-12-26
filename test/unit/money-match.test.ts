import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
    FORMATTED_MONEY_PATTERN,
    ORDER_NUMBER_PATTERN,
    exactMoneyPattern,
} from '../../src/config/money-match';

describe('exactMoneyPattern & order/summary oracles (Review Risk 3)', () => {
    test('matches currency-prefixed and bare formatted amounts', () => {
        const pattern = exactMoneyPattern('45.00');
        for (const valid of ['$45.00', '€45.00', 'USD 45.00', '45.00', 'Subtotal: $45.00 ']) {
            assert.match(valid, pattern, valid);
        }
    });

    test('negative control: rejects numeric substring false positives ($145.00, $45.009, $1,045.00)', () => {
        const pattern = exactMoneyPattern('45.00');
        for (const falsePositive of ['$145.00', '$45.009', '$0.45.00', '$1,045.00', '245.00']) {
            assert.doesNotMatch(falsePositive, pattern, falsePositive);
        }
    });

    test('negative control: ORDER_NUMBER_PATTERN rejects empty and non-numeric order IDs', () => {
        assert.match('000000004', ORDER_NUMBER_PATTERN);
        assert.match('123456', ORDER_NUMBER_PATTERN);
        for (const bad of ['', '   ', 'Pending', '#000000004', 'ORD-42']) {
            assert.doesNotMatch(bad, ORDER_NUMBER_PATTERN, bad);
        }
    });

    test('FORMATTED_MONEY_PATTERN matches populated Order Summary totals and rejects empty summaries', () => {
        assert.match('Order Summary 1 Item in Cart Cart Subtotal $45.00', FORMATTED_MONEY_PATTERN);
        assert.doesNotMatch('Order Summary 0 Items in Cart', FORMATTED_MONEY_PATTERN);
    });
});
