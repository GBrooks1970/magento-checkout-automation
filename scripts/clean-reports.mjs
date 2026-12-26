#!/usr/bin/env node
/**
 * Report directory hygiene helper (Review Risk 7 / MAG-MAINT-09).
 *
 * Removes stale Serenity JSON/PNG artefacts and Playwright failure traces/videos
 * from `docs/reports/` while strictly preserving `docs/reports/.gitkeep`.
 * Wired as `pretest`, `pretest:smoke`, and `npm run clean:reports`.
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const DEFAULT_REPORTS_DIR = path.resolve(__dirname, '..', 'docs', 'reports');

const ARTEFACT_EXTENSIONS = new Set(['.json', '.png']);
const ARTEFACT_SUBDIRS = new Set(['traces', 'videos']);

/**
 * Deletes stale report artefacts inside `reportsDir` while preserving `.gitkeep`.
 * Returns counts of removed files and directories.
 */
export function cleanReportsDir(reportsDir = DEFAULT_REPORTS_DIR) {
    if (!fs.existsSync(reportsDir)) {
        return { removedFiles: 0, removedDirs: 0, preserved: [] };
    }

    let removedFiles = 0;
    let removedDirs = 0;
    const preserved = [];

    for (const entry of fs.readdirSync(reportsDir, { withFileTypes: true })) {
        if (entry.name === '.gitkeep') {
            preserved.push(entry.name);
            continue;
        }

        const fullPath = path.join(reportsDir, entry.name);
        if (entry.isDirectory() && ARTEFACT_SUBDIRS.has(entry.name)) {
            fs.rmSync(fullPath, { recursive: true, force: true });
            removedDirs += 1;
        } else if (entry.isFile() && ARTEFACT_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
            fs.unlinkSync(fullPath);
            removedFiles += 1;
        } else {
            preserved.push(entry.name);
        }
    }

    return { removedFiles, removedDirs, preserved };
}

function isMainModule() {
    if (!process.argv[1]) {
        return false;
    }
    return pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;
}

if (isMainModule()) {
    const targetDir = process.argv[2] ? path.resolve(process.argv[2]) : DEFAULT_REPORTS_DIR;
    const { removedFiles, removedDirs } = cleanReportsDir(targetDir);
    console.log(
        `clean:reports OK - removed ${removedFiles} artefact file(s) and ${removedDirs} directory(ies) from ${path.relative(process.cwd(), targetDir) || '.'} (.gitkeep preserved).`,
    );
}
