/**
 * Escapes double quotes and backslashes for safe interpolation inside double-quoted
 * CSS attribute selectors (`a[title="..."]`) (Review Risk 9).
 */
export function escapeCssAttr(value: string): string {
    return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}
