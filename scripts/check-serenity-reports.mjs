#!/usr/bin/env node
/**
 * Serenity BDD JSON report guard (MAG-C09 / MAG-MAINT-07).
 *
 * Extracted from inline bash in `.github/workflows/ci.yml` and wired to
 * `config/expected-counts.json` (`serenityReportDocuments: 10`). Fails closed
 * on missing directory, zero JSON files (starved stdout formatter), 0-byte or
 * invalid/empty-object JSON files, or any count mismatch against the expected
 * document count.
 *
 * Node built-ins only.
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
export const DEFAULT_REPORTS_DIR = path.join(REPO_ROOT, 'docs', 'reports');
export const EXPECTED_COUNTS_PATH = path.join(REPO_ROOT, 'config', 'expected-counts.json');

export function loadExpectedReportDocumentCount(countsPath = EXPECTED_COUNTS_PATH) {
    const parsed = JSON.parse(fs.readFileSync(countsPath, 'utf8'));
    const count = parsed?.serenityReportDocuments;
    if (typeof count !== 'number' || !Number.isInteger(count) || count < 1) {
        throw new Error(`Invalid serenityReportDocuments in ${countsPath}: expected positive integer.`);
    }
    return count;
}

/**
 * Validates that `reportsDir` exists and contains exactly `expectedCount`
 * non-empty, parseable, non-empty-object Serenity JSON documents.
 */
export function verifySerenityReportDir(
    reportsDir = DEFAULT_REPORTS_DIR,
    expectedCount = loadExpectedReportDocumentCount(),
) {
    if (!fs.existsSync(reportsDir) || !fs.statSync(reportsDir).isDirectory()) {
        throw new Error(
            `Serenity report directory does not exist: "${reportsDir}". ` +
            'Refusing to render or publish an empty-shell report.',
        );
    }

    const jsonFiles = fs
        .readdirSync(reportsDir)
        .filter((name) => name.toLowerCase().endsWith('.json'))
        .sort();

    if (jsonFiles.length === 0) {
        throw new Error(
            `${reportsDir} contains 0 Serenity JSON file(s). ` +
            'The @serenity-js/cucumber adapter may have been displaced from Cucumber\'s single ' +
            'stdout-formatter slot (the starved-formatter lesson, PR #19) — check the "format" ' +
            'array in cucumber.js. Rendering now would publish an empty-shell report.',
        );
    }

    const validFiles = [];
    for (const fileName of jsonFiles) {
        const fullPath = path.join(reportsDir, fileName);
        const stat = fs.statSync(fullPath);
        if (stat.size === 0) {
            throw new Error(`Serenity report file is empty (0 bytes): "${fileName}".`);
        }

        let parsed;
        try {
            parsed = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
        } catch (err) {
            throw new Error(
                `Serenity report file contains invalid JSON: "${fileName}" (${err instanceof Error ? err.message : String(err)}).`,
            );
        }

        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || Object.keys(parsed).length === 0) {
            throw new Error(`Serenity report file must contain a non-empty JSON object: "${fileName}".`);
        }

        validFiles.push(fileName);
    }

    if (validFiles.length !== expectedCount) {
        throw new Error(
            `${reportsDir} contains ${validFiles.length} valid Serenity JSON file(s), ` +
            `expected exactly ${expectedCount} (config/expected-counts.json). ` +
            'This usually means a tag expression or feature/scenario selection has narrowed (or widened) ' +
            'what actually ran — check cucumber.js against features/**/*.feature, or update ' +
            'config/expected-counts.json if the scenario/outline count changed deliberately.',
        );
    }

    return { count: validFiles.length, files: validFiles };
}

function isMainModule() {
    if (!process.argv[1]) {
        return false;
    }
    return pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;
}

if (isMainModule()) {
    try {
        const reportsDir = process.argv[2] ? path.resolve(process.argv[2]) : DEFAULT_REPORTS_DIR;
        const expected = process.env.SERENITY_EXPECTED_SCENARIOS
            ? Number.parseInt(process.env.SERENITY_EXPECTED_SCENARIOS, 10)
            : loadExpectedReportDocumentCount();
        const { count } = verifySerenityReportDir(reportsDir, expected);
        console.log(
            `Guard OK: ${count} valid non-empty Serenity JSON file(s) in ${path.relative(process.cwd(), reportsDir) || '.'}, matching the expected ${expected}.`,
        );
    } catch (err) {
        console.error(`::error::${err instanceof Error ? err.message : String(err)}`);
        process.exit(1);
    }
}
