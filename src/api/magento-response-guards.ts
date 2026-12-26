/**
 * Hand-written runtime response guards for Magento REST V1 payloads (MAG-MAINT-04 /
 * Review Risk 4). Zero external dependencies; every failure names the endpoint and
 * the observed payload shape so malformed or drifted responses fail fast at the API
 * boundary rather than cascading into confusing UI timeouts.
 */

export interface MagentoProduct {
    sku: string;
    name: string;
    price: number;
}

export interface ProductSearchResult {
    items: MagentoProduct[];
    total_count: number;
}

export function describePayloadShape(value: unknown): string {
    if (value === null) {
        return 'null';
    }
    if (Array.isArray(value)) {
        return `array(length=${value.length})`;
    }
    if (typeof value === 'string') {
        return value.trim().length === 0 ? 'empty string' : `string(length=${value.length})`;
    }
    if (typeof value === 'object') {
        const keys = Object.keys(value as Record<string, unknown>);
        return keys.length === 0 ? 'empty object {}' : `object with keys [${keys.join(', ')}]`;
    }
    return typeof value;
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Validates the `POST /rest/V1/integration/admin/token` JSON response (expected:
 * a non-empty bearer token string).
 */
export function parseAdminToken(
    body: unknown,
    endpoint = '/rest/V1/integration/admin/token',
): string {
    if (typeof body !== 'string' || body.trim().length === 0) {
        throw new Error(
            `Unexpected response shape from ${endpoint}: expected non-empty token string, ` +
            `received ${describePayloadShape(body)}.`,
        );
    }
    return body.trim();
}

/**
 * Validates the `GET /rest/V1/products` JSON response (expected:
 * `{ total_count: number, items: Array<{ sku: string, name: string, price: number }> }`).
 */
export function parseProductSearchResult(
    body: unknown,
    endpoint = '/rest/V1/products',
): ProductSearchResult {
    if (!isPlainRecord(body)) {
        throw new Error(
            `Unexpected response shape from ${endpoint}: expected product search object, ` +
            `received ${describePayloadShape(body)}.`,
        );
    }

    const totalCount = body.total_count;
    if (typeof totalCount !== 'number' || !Number.isInteger(totalCount) || totalCount < 0) {
        throw new Error(
            `Unexpected response shape from ${endpoint}: expected non-negative integer "total_count", ` +
            `received ${describePayloadShape(totalCount)} in ${describePayloadShape(body)}.`,
        );
    }

    if (!Array.isArray(body.items)) {
        throw new Error(
            `Unexpected response shape from ${endpoint}: expected array "items", ` +
            `received ${describePayloadShape(body.items)}.`,
        );
    }

    const validatedItems: MagentoProduct[] = [];
    for (let index = 0; index < body.items.length; index += 1) {
        const item = body.items[index];
        if (
            !isPlainRecord(item) ||
            typeof item.sku !== 'string' ||
            item.sku.trim().length === 0 ||
            typeof item.name !== 'string' ||
            item.name.trim().length === 0 ||
            typeof item.price !== 'number' ||
            !Number.isFinite(item.price)
        ) {
            throw new Error(
                `Unexpected response shape from ${endpoint}: invalid product entry at items[${index}], ` +
                `expected { sku: string, name: string, price: number }, received ${describePayloadShape(item)}.`,
            );
        }
        validatedItems.push({
            sku: item.sku,
            name: item.name,
            price: item.price,
        });
    }

    return {
        total_count: totalCount,
        items: validatedItems,
    };
}

/**
 * Validates the `POST /rest/V1/guest-carts` JSON response (expected:
 * a non-empty masked quote ID string).
 */
export function parseGuestCartId(
    body: unknown,
    endpoint = '/rest/V1/guest-carts',
): string {
    if (typeof body !== 'string' || body.trim().length === 0) {
        throw new Error(
            `Unexpected response shape from ${endpoint}: expected non-empty masked guest-cart ID string, ` +
            `received ${describePayloadShape(body)}.`,
        );
    }
    return body.trim();
}
