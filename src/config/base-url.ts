/**
 * Normalise `BASE_URL` once at configuration load time so callers joining
 * paths such as `${BASE_URL}/rest/V1` or `${BASE_URL}/checkout` never produce
 * double slashes when an operator supplies a trailing slash (e.g.
 * `BASE_URL=http://localhost:8080/`).
 */
export const DEFAULT_BASE_URL = 'http://localhost:8080';

export function normaliseBaseUrl(raw: string | undefined): string {
    const trimmed = (raw ?? '').trim();
    if (trimmed.length === 0) {
        return DEFAULT_BASE_URL;
    }
    return trimmed.replace(/\/+$/, '') || DEFAULT_BASE_URL;
}
