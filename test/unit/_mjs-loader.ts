import * as path from 'node:path';
import { pathToFileURL } from 'node:url';

const REPO_ROOT = path.resolve(__dirname, '..', '..');

// Prevent TypeScript's CommonJS compiler from downleveling dynamic `import()`
// into `require()`, so ESM `.mjs` scripts load identically across Node LTS versions.
const nativeImport = new Function('specifier', 'return import(specifier);') as (
    specifier: string,
) => Promise<Record<string, unknown>>;

export function importRepoScript<T = Record<string, unknown>>(relativePath: string): Promise<T> {
    const absolutePath = path.resolve(REPO_ROOT, relativePath);
    return nativeImport(pathToFileURL(absolutePath).href) as Promise<T>;
}
