import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
    parseAdminToken,
    parseGuestCartId,
    parseProductSearchResult,
} from '../../src/api/magento-response-guards';
import { createMagentoApiClient } from '../../src/api/MagentoApiClient';
import { assertCartSeedAdoptionResponse } from '../../src/interactions/VerifyCartSeedAdoption';

describe('src/api/magento-response-guards.ts (MAG-MAINT-04 negative controls)', () => {
    test('parseAdminToken rejects null, numbers, empty strings, and objects naming endpoint & shape', () => {
        for (const bad of [null, 123, '', '   ', {}, []]) {
            assert.throws(
                () => parseAdminToken(bad),
                /\/rest\/V1\/integration\/admin\/token.*received/,
                `expected failure for ${JSON.stringify(bad)}`,
            );
        }
        assert.equal(parseAdminToken('abc-token-123'), 'abc-token-123');
    });

    test('parseProductSearchResult rejects malformed payloads including { items: "wrong" } and { total_count: 1, items: [{}] }', () => {
        const badBodies: unknown[] = [
            null,
            123,
            '',
            {},
            { total_count: 1, items: 'wrong' },
            { total_count: 1, items: [{}] },
            { total_count: -1, items: [] },
            { total_count: 1, items: [{ sku: 'SKU-1', name: 'Bag', price: '45.00' }] },
        ];
        for (const bad of badBodies) {
            assert.throws(
                () => parseProductSearchResult(bad),
                /\/rest\/V1\/products.*received/,
                `expected failure for ${JSON.stringify(bad)}`,
            );
        }

        const ok = parseProductSearchResult({
            total_count: 1,
            items: [{ sku: '24-WB04', name: 'Push It Messenger Bag', price: 45 }],
        });
        assert.equal(ok.total_count, 1);
        assert.equal(ok.items[0].sku, '24-WB04');
    });

    test('parseGuestCartId rejects null, numbers, empty strings, and objects naming endpoint & shape', () => {
        for (const bad of [null, 123, '', '   ', { id: 'abc' }]) {
            assert.throws(
                () => parseGuestCartId(bad),
                /\/rest\/V1\/guest-carts.*received/,
                `expected failure for ${JSON.stringify(bad)}`,
            );
        }
        assert.equal(parseGuestCartId('masked-quote-id-xyz'), 'masked-quote-id-xyz');
    });
});

describe('MagentoApiClient timeout & AbortSignal enforcement (Review Risk 4)', () => {
    test('negative control: hanging fetch exceeding timeoutMs aborts cleanly with TimeoutError', async () => {
        const hangingFetch = (_input: string, init?: RequestInit): Promise<Response> =>
            new Promise((_resolve, reject) => {
                const signal = init?.signal;
                assert.ok(signal, 'fetch init must carry an AbortSignal');
                if (signal.aborted) {
                    reject(signal.reason);
                    return;
                }
                signal.addEventListener('abort', () => reject(signal.reason), { once: true });
            });

        const client = createMagentoApiClient({
            baseUrl: () => 'http://localhost:8080/',
            fetchImpl: hangingFetch,
            timeoutMs: 40,
        });

        assert.equal(client.restBaseUrl(), 'http://localhost:8080/rest/V1');

        await assert.rejects(
            () => client.createGuestCart(),
            (err: unknown) =>
                err instanceof Error && (err.name === 'TimeoutError' || /abort|timeout/i.test(err.message)),
        );
    });
});

describe('assertCartSeedAdoptionResponse (Portfolio_CartSeed oracle, Review Risk 4)', () => {
    test('negative controls: rejects HTTP 404 HTML page, HTTP 400, non-JSON, and { ok: false }', () => {
        assert.throws(
            () => assertCartSeedAdoptionResponse(404, '<!DOCTYPE html><html><body>404 Not Found</body></html>'),
            /HTTP 404.*cartseed\/general\/active/,
        );
        assert.throws(
            () => assertCartSeedAdoptionResponse(400, '{"ok":false,"error":"Missing required parameter: id"}'),
            /HTTP 400/,
        );
        assert.throws(
            () => assertCartSeedAdoptionResponse(200, '{"ok":false,"error":"No active quote"}'),
            /ok !== true.*No active quote/,
        );
        assert.throws(
            () => assertCartSeedAdoptionResponse(200, '<html>unexpected html</html>'),
            /non-JSON body/,
        );
    });

    test('positive control: accepts HTTP 200 { ok: true, quote_id, items_qty }', () => {
        const parsed = assertCartSeedAdoptionResponse(200, '{"ok":true,"quote_id":42,"items_qty":2}');
        assert.deepEqual(parsed, { ok: true, quote_id: 42, items_qty: 2 });
    });
});
