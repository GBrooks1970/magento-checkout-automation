import { Task } from '@serenity-js/core';
import { GetRequest, LastResponse, Send } from '@serenity-js/rest';
import { Ensure, equals, isGreaterThan } from '@serenity-js/assertions';
import { BASE_URL } from '../serenity.config';
import { normaliseBaseUrl } from '../config/base-url';
import { isLocalhostTarget } from '../config/target-host';
import {
    parseAdminToken,
    parseGuestCartId,
    parseProductSearchResult,
    type ProductSearchResult,
} from './magento-response-guards';

/**
 * Thin client over the Magento REST API, used to establish and verify test
 * preconditions via the API rather than the UI ("API setup, UI assertion" —
 * ADR-0003). The Background step uses {@link verifyProductIsAvailable} so a
 * scenario fails fast with a clear API error if its product/price assumption is
 * wrong, instead of failing obscurely deep in the UI.
 *
 * Auth: catalogue endpoints are admin-scoped, so an admin bearer token is
 * required. {@link authenticate} resolves one once per run — preferring an
 * explicit MAGENTO_ADMIN_TOKEN, otherwise minting one from admin credentials.
 * The well-known `admin`/`Password123!` defaults are used ONLY when BASE_URL
 * resolves to localhost (the Docker test target); against any other host,
 * missing credentials fail fast rather than probing a real store with guessable
 * defaults (review R-09).
 *
 * Every fetch call carries an explicit `AbortSignal.timeout(...)` ceiling and
 * validates its JSON response shape through hand-written runtime guards
 * (`src/api/magento-response-guards.ts`, MAG-MAINT-04 / Review Risk 4).
 *
 * NOTE: Magento 2.4.x blocks token issuance until admin 2FA is disabled on the
 * test target — see docs/admin-api-token-guide.md.
 */

export const DEFAULT_API_TIMEOUT_MS = 15_000;

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

export interface MagentoApiClientOptions {
    baseUrl?: () => string;
    fetchImpl?: FetchLike;
    timeoutMs?: number;
}

export function createMagentoApiClient(options: MagentoApiClientOptions = {}) {
    const resolveBaseUrl = () => normaliseBaseUrl(options.baseUrl ? options.baseUrl() : BASE_URL);
    const fetchImpl: FetchLike = options.fetchImpl ?? ((input, init) => fetch(input, init));
    const timeoutMs = options.timeoutMs ?? DEFAULT_API_TIMEOUT_MS;

    let cachedToken: string | undefined;

    const restBaseUrl = (): string => `${resolveBaseUrl()}/rest/V1`;
    const targetIsLocalhost = (): boolean => isLocalhostTarget(resolveBaseUrl());

    const withTimeout = (init: RequestInit = {}): RequestInit => ({
        ...init,
        signal: AbortSignal.timeout(timeoutMs),
    });

    const authenticate = async (): Promise<string> => {
        if (cachedToken) {
            return cachedToken;
        }

        const explicit = process.env.MAGENTO_ADMIN_TOKEN;
        if (explicit && explicit.trim().length > 0) {
            cachedToken = explicit.trim();
            return cachedToken;
        }

        const usernameEnv = process.env.MAGENTO_ADMIN_USERNAME;
        const passwordEnv = process.env.MAGENTO_ADMIN_PASSWORD;

        // Fall back to the well-known Docker test-target credentials only for a
        // localhost target. Against any other host, require explicit env vars
        // rather than probing a real store with guessable defaults (R-09).
        if (!targetIsLocalhost() && (!usernameEnv || !passwordEnv)) {
            throw new Error(
                `Refusing to authenticate against a non-localhost target (${resolveBaseUrl()}) ` +
                'with default credentials. Set MAGENTO_ADMIN_TOKEN, or both ' +
                'MAGENTO_ADMIN_USERNAME and MAGENTO_ADMIN_PASSWORD, for this store. ' +
                'The admin/Password123! defaults apply only to the local Docker test target.',
            );
        }

        const username = usernameEnv ?? 'admin';
        const password = passwordEnv ?? 'Password123!';
        const endpoint = `${restBaseUrl()}/integration/admin/token`;

        const response = await fetchImpl(
            endpoint,
            withTimeout({
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password }),
            }),
        );

        if (!response.ok) {
            const detail = await response.text();
            throw new Error(
                `Failed to obtain a Magento admin token (HTTP ${response.status}). ` +
                'On Magento 2.4.x this usually means admin 2FA is still enabled on the ' +
                'test target — disable it (see docs/admin-api-token-guide.md) or supply ' +
                `MAGENTO_ADMIN_TOKEN directly. Response: ${detail}`,
            );
        }

        cachedToken = parseAdminToken(await response.json(), endpoint);
        return cachedToken;
    };

    const token = (): string => {
        if (!cachedToken) {
            throw new Error(
                'MagentoApi.authenticate() must run before any API request ' +
                '(it is called in the BeforeAll hook in src/hooks/browser.hooks.ts).',
            );
        }
        return cachedToken;
    };

    const skuForProduct = async (productName: string): Promise<string> => {
        const endpoint =
            `${restBaseUrl()}/products` +
            '?searchCriteria[filterGroups][0][filters][0][field]=name' +
            `&searchCriteria[filterGroups][0][filters][0][value]=${encodeURIComponent(productName)}` +
            '&searchCriteria[filterGroups][0][filters][0][conditionType]=eq';

        const response = await fetchImpl(
            endpoint,
            withTimeout({
                headers: { Authorization: `Bearer ${token()}` },
            }),
        );
        if (!response.ok) {
            throw new Error(`Product lookup for "${productName}" failed (HTTP ${response.status}).`);
        }

        const result = parseProductSearchResult(await response.json(), '/rest/V1/products');
        if (result.total_count < 1 || result.items.length === 0) {
            throw new Error(`No catalogue product matches name "${productName}".`);
        }
        return result.items[0].sku;
    };

    const createGuestCart = async (): Promise<string> => {
        const endpoint = `${restBaseUrl()}/guest-carts`;
        const response = await fetchImpl(endpoint, withTimeout({ method: 'POST' }));
        if (!response.ok) {
            throw new Error(`Failed to create a guest cart (HTTP ${response.status}): ${await response.text()}`);
        }
        return parseGuestCartId(await response.json(), endpoint);
    };

    const addItemToGuestCart = async (maskedCartId: string, sku: string, qty: number): Promise<void> => {
        const endpoint = `${restBaseUrl()}/guest-carts/${encodeURIComponent(maskedCartId)}/items`;
        const response = await fetchImpl(
            endpoint,
            withTimeout({
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ cartItem: { quote_id: maskedCartId, sku, qty } }),
            }),
        );
        if (!response.ok) {
            throw new Error(
                `Failed to add ${qty} x ${sku} to guest cart ${maskedCartId} ` +
                `(HTTP ${response.status}): ${await response.text()}`,
            );
        }
    };

    const verifyProductIsAvailable = (productName: string, expectedPrice: number): Task =>
        Task.where(`#actor verifies "${productName}" is available at ${expectedPrice} via the API`,
            Send.a(
                GetRequest.to(
                    '/rest/V1/products' +
                    '?searchCriteria[filterGroups][0][filters][0][field]=name' +
                    `&searchCriteria[filterGroups][0][filters][0][value]=${encodeURIComponent(productName)}` +
                    '&searchCriteria[filterGroups][0][filters][0][conditionType]=eq',
                ).using({
                    headers: { Authorization: `Bearer ${token()}` },
                }),
            ),
            Ensure.that(LastResponse.status(), equals(200)),
            // total_count > 0 proves the product exists (a no-match search is still 200).
            Ensure.that(LastResponse.body<ProductSearchResult>().total_count, isGreaterThan(0)),
            Ensure.that(LastResponse.body<ProductSearchResult>().items[0].name, equals(productName)),
            Ensure.that(LastResponse.body<ProductSearchResult>().items[0].price, equals(expectedPrice)),
        );

    return {
        restBaseUrl,
        authenticate,
        token,
        skuForProduct,
        createGuestCart,
        addItemToGuestCart,
        verifyProductIsAvailable,
    };
}

export const MagentoApi = createMagentoApiClient();
