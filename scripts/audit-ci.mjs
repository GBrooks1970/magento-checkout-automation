#!/usr/bin/env node
/**
 * Fail-closed dependency-audit gate (SEC-01 / MAG-MAINT-06 / Decision M-3(a);
 * see docs/dependency-audit-policy.md).
 *
 * Parses `npm audit --package-lock-only --json` and decides on validated JSON
 * content rather than raw npm exit code:
 *   - >= 1 high or critical advisory        -> FAIL (exit 1), print offenders.
 *   - valid report with 0 high/critical     -> PASS (exit 0).
 *   - missing/malformed JSON or missing     -> retry up to 3 attempts; if still
 *     `metadata.vulnerabilities` counts        unusable, FAIL CLOSED (exit 1)
 *                                              so an advisory-endpoint outage
 *                                              cannot silently turn CI green.
 *
 * Node built-ins only; no new dependency in the tree being audited.
 */
import { spawnSync } from 'node:child_process';
import * as path from 'node:path';
import { pathToFileURL } from 'node:url';

export const DEFAULT_MAX_ATTEMPTS = 3;
export const DEFAULT_RETRY_DELAY_MS = 2000;

/** Blocking sleep with no dependency and no platform-specific shell call. */
export function defaultSleep(ms) {
    if (ms <= 0) {
        return;
    }
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

/**
 * Runs `npm audit --package-lock-only --json`; the JSON report is emitted on
 * stdout regardless of exit code (npm audit exits non-zero when advisories
 * exist). `shell: true` resolves `npm.cmd` on Windows as well as `npm` on Linux.
 */
export function defaultRunAudit() {
    const result = spawnSync('npm', ['audit', '--package-lock-only', '--json'], {
        encoding: 'utf8',
        shell: true,
    });
    return {
        stdout: result.stdout ?? '',
        stderr: result.stderr ?? '',
        status: result.status,
    };
}

export function parseAuditJson(stdout) {
    if (typeof stdout !== 'string' || stdout.trim().length === 0) {
        return null;
    }
    try {
        const parsed = JSON.parse(stdout);
        return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
    } catch {
        return null;
    }
}

function isNonNegativeNumber(value) {
    return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

/**
 * Pure evaluation of a single `npm audit --json` invocation.
 * Returns `{ status: 'ok' | 'fail' | 'inconclusive', exitCode, message, counts? }`.
 */
export function evaluateAuditOutput(stdout, stderr = '') {
    const report = parseAuditJson(stdout);
    const counts = report?.metadata?.vulnerabilities;

    const validCounts =
        counts &&
        typeof counts === 'object' &&
        !Array.isArray(counts) &&
        isNonNegativeNumber(counts.critical) &&
        isNonNegativeNumber(counts.high) &&
        (counts.moderate === undefined || isNonNegativeNumber(counts.moderate)) &&
        (counts.low === undefined || isNonNegativeNumber(counts.low));

    if (validCounts) {
        const critical = counts.critical;
        const high = counts.high;
        const moderate = counts.moderate ?? 0;
        const low = counts.low ?? 0;

        if (critical + high > 0) {
            const names = Object.entries(report.vulnerabilities ?? {})
                .filter(([, v]) => v && (v.severity === 'high' || v.severity === 'critical'))
                .map(([name, v]) => `${name} (${v.severity})`)
                .join(', ');
            return {
                status: 'fail',
                exitCode: 1,
                counts: { critical, high, moderate, low },
                message: `audit:ci FAIL - ${critical} critical, ${high} high advisory(ies): ${names || '(see npm audit)'}`,
            };
        }

        return {
            status: 'ok',
            exitCode: 0,
            counts: { critical, high, moderate, low },
            message: `audit:ci OK - 0 high/critical (moderate ${moderate}, low ${low}).`,
        };
    }

    const detail =
        report?.error?.summary ||
        report?.error?.detail ||
        (String(stderr)
            .split('\n')
            .find((line) => /audit|endpoint|bad request|400|502|503|network|econn/i.test(line)) ?? ''
        ).trim() ||
        (report ? 'missing or malformed metadata.vulnerabilities counts' : 'unparseable or empty npm audit output');

    return {
        status: 'inconclusive',
        exitCode: 1,
        detail,
        message: `inconclusive npm audit report: ${detail}`,
    };
}

/**
 * Executes the audit gate with bounded retries on inconclusive output.
 * Under MAG-MAINT-06 / Decision M-3(a), `failClosed` defaults to `true` (exit 1
 * when retries are exhausted without a usable JSON report).
 */
export function runAuditGate(options = {}) {
    const runAudit = options.runAudit ?? defaultRunAudit;
    const sleep = options.sleep ?? defaultSleep;
    const maxAttempts = options.maxAttempts ?? DEFAULT_MAX_ATTEMPTS;
    const retryDelayMs = options.retryDelayMs ?? DEFAULT_RETRY_DELAY_MS;
    const failClosed = options.failClosed ?? true;
    const logger = options.logger ?? console;

    let lastDetail = 'unparseable or empty npm audit output';

    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        const { stdout, stderr } = runAudit();
        const evaluation = evaluateAuditOutput(stdout, stderr);

        if (evaluation.status === 'ok') {
            logger.log(evaluation.message);
            return { ...evaluation, attempts: attempt };
        }

        if (evaluation.status === 'fail') {
            logger.error(evaluation.message);
            return { ...evaluation, attempts: attempt };
        }

        lastDetail = evaluation.detail;
        logger.warn(
            `audit:ci - attempt ${attempt}/${maxAttempts} inconclusive (registry/endpoint issue): ${lastDetail}`,
        );

        if (attempt < maxAttempts) {
            sleep(retryDelayMs);
        }
    }

    if (failClosed) {
        const message =
            `audit:ci FAIL - npm audit was inconclusive after ${maxAttempts} attempt(s) (${lastDetail}). ` +
            'Failing closed per MAG-MAINT-06 / Decision M-3(a) so an unreachable advisory endpoint ' +
            'cannot silently pass the security gate; re-run the job once the registry recovers. ' +
            'See docs/dependency-audit-policy.md.';
        logger.error(message);
        return { status: 'inconclusive', exitCode: 1, detail: lastDetail, message, attempts: maxAttempts };
    }

    const message =
        `audit:ci WARN - npm audit was inconclusive after ${maxAttempts} attempt(s) (${lastDetail}). ` +
        'Treated as INCONCLUSIVE (fail-open override active). See docs/dependency-audit-policy.md.';
    logger.warn(message);
    return { status: 'inconclusive', exitCode: 0, detail: lastDetail, message, attempts: maxAttempts };
}

function isMainModule() {
    if (!process.argv[1]) {
        return false;
    }
    return pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;
}

if (isMainModule()) {
    const result = runAuditGate();
    process.exit(result.exitCode);
}
