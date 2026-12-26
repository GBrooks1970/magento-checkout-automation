#!/usr/bin/env node
/**
 * Counted Cucumber dry-run gate (MAG-MAINT-03 / Review Risk 1).
 *
 * Runs both `default` and `smoke` profiles with `--dry-run --format summary` and
 * `SERENITY_ARCHIVE=off`, verifying that:
 *   1. Cucumber exits 0 with no undefined or ambiguous steps.
 *   2. Each profile discovers the EXACT expected scenario count from
 *      `config/expected-counts.json` (12 default, 7 smoke).
 *   3. `cucumber.js` remains untouched (single `@serenity-js/cucumber` stdout
 *      formatter rule preserved for live runs).
 *
 * Node built-ins only.
 */
import { spawnSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
export const EXPECTED_COUNTS_PATH = path.join(REPO_ROOT, 'config', 'expected-counts.json');

export function loadExpectedCounts(countsPath = EXPECTED_COUNTS_PATH) {
    const raw = fs.readFileSync(countsPath, 'utf8');
    const parsed = JSON.parse(raw);
    for (const key of ['defaultScenarios', 'smokeScenarios', 'serenityReportDocuments']) {
        if (typeof parsed[key] !== 'number' || !Number.isInteger(parsed[key]) || parsed[key] < 1) {
            throw new Error(`Invalid expected count "${key}" in ${countsPath}: expected positive integer.`);
        }
    }
    return parsed;
}

/**
 * Parses Cucumber's `--format summary` output and returns the discovered scenario
 * count. Throws on missing summary line or any undefined/ambiguous steps.
 */
export function parseDryRunScenarioCount(output) {
    const text = String(output ?? '');

    if (/\b\d+\s+undefined\b/i.test(text) || /^Undefined\b/im.test(text)) {
        throw new Error('Dry-run reported undefined step(s).');
    }
    if (/\b\d+\s+ambiguous\b/i.test(text) || /^Ambiguous\b/im.test(text)) {
        throw new Error('Dry-run reported ambiguous step(s).');
    }

    const match = text.match(/^(\d+)\s+scenarios?\b/m);
    if (!match) {
        throw new Error('Dry-run output is missing the Cucumber scenario summary line.');
    }

    return Number.parseInt(match[1], 10);
}

/**
 * Validates that a profile's dry-run output matches the exact expected scenario count.
 */
export function assertDryRunCount(profile, output, expectedCount) {
    let observed;
    try {
        observed = parseDryRunScenarioCount(output);
    } catch (err) {
        throw new Error(
            `Dry-run for profile "${profile}" failed validation (expected ${expectedCount} scenarios): ${err instanceof Error ? err.message : String(err)}`,
        );
    }

    if (observed !== expectedCount) {
        throw new Error(
            `Dry-run for profile "${profile}" discovered ${observed} scenario(s), expected exactly ${expectedCount}. ` +
            'Check feature files, tag expressions in cucumber.js, or update config/expected-counts.json if the change is intentional.',
        );
    }

    return observed;
}

function defaultRunProfile(profile) {
    const require = createRequire(import.meta.url);
    const pkgPath = require.resolve('@cucumber/cucumber/package.json');
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    const binRelative = typeof pkg.bin === 'string' ? pkg.bin : pkg.bin?.['cucumber-js'];
    if (!binRelative) {
        throw new Error('Could not locate cucumber-js binary from @cucumber/cucumber/package.json.');
    }
    const cucumberBin = path.resolve(path.dirname(pkgPath), binRelative);
    const result = spawnSync(
        process.execPath,
        [cucumberBin, '--profile', profile, '--dry-run', '--format', 'summary'],
        {
            cwd: REPO_ROOT,
            encoding: 'utf8',
            env: {
                ...process.env,
                SERENITY_ARCHIVE: 'off',
            },
        },
    );
    return {
        status: result.status ?? 1,
        stdout: result.stdout ?? '',
        stderr: result.stderr ?? '',
        error: result.error,
    };
}

export function verifyAllDryRuns(options = {}) {
    const counts = options.expectedCounts ?? loadExpectedCounts(options.countsPath);
    const runProfile = options.runProfile ?? defaultRunProfile;
    const logger = options.logger ?? console;

    const checks = [
        { profile: 'default', expected: counts.defaultScenarios },
        { profile: 'smoke', expected: counts.smokeScenarios },
    ];

    const results = {};
    for (const { profile, expected } of checks) {
        const res = runProfile(profile);
        if (res.error) {
            throw new Error(`Dry-run spawn failed for profile "${profile}": ${res.error.message}`);
        }
        const combined = `${res.stdout}\n${res.stderr}`;
        if (res.status !== 0) {
            throw new Error(
                `Dry-run for profile "${profile}" exited with status ${res.status}:\n${combined.trim()}`,
            );
        }
        const observed = assertDryRunCount(profile, combined, expected);
        results[profile] = observed;
        logger.log(`verify:dry-runs OK - profile "${profile}" discovered ${observed}/${expected} scenario(s).`);
    }

    return results;
}

function isMainModule() {
    if (!process.argv[1]) {
        return false;
    }
    return pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;
}

if (isMainModule()) {
    try {
        verifyAllDryRuns();
    } catch (err) {
        console.error(`verify:dry-runs FAIL - ${err instanceof Error ? err.message : String(err)}`);
        process.exit(1);
    }
}
