#!/usr/bin/env node
/**
 * GHCR pre-baked image preflight guard (MAG-MAINT-07 / CODEX-09).
 *
 * Extracted from inline bash in `.github/workflows/ci.yml` so both reference
 * validation (exact 2 `ghcr.io/` images, strict `@sha256:<64-lowercase-hex>`
 * digest pin) and manifest-availability reporting are unit-tested with failing
 * negative controls.
 *
 * Node built-ins only.
 */
import { spawnSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { pathToFileURL } from 'node:url';

export const EXPECTED_GHCR_IMAGE_COUNT = 2;
export const GHCR_DIGEST_PIN_PATTERN = /^ghcr\.io\/[^@\s]+@sha256:[a-f0-9]{64}$/;

/**
 * Filters `docker compose config --images` output to `ghcr.io/` lines and
 * enforces CODEX-09: exactly 2 references, every one pinned with a full
 * 64-character lowercase SHA-256 digest (`@sha256:<64-hex>`).
 */
export function validateGhcrImageRefs(imageLines) {
    const lines = Array.isArray(imageLines)
        ? imageLines
        : String(imageLines ?? '').split(/\r?\n/);

    const ghcrRefs = lines
        .map((line) => line.trim())
        .filter((line) => line.startsWith('ghcr.io/'));

    if (ghcrRefs.length !== EXPECTED_GHCR_IMAGE_COUNT) {
        throw new Error(
            `Expected exactly ${EXPECTED_GHCR_IMAGE_COUNT} ghcr.io image references in ` +
            `docker-compose.ci.yml, found ${ghcrRefs.length} — the overlay and this guard have drifted apart.`,
        );
    }

    for (const ref of ghcrRefs) {
        if (!GHCR_DIGEST_PIN_PATTERN.test(ref)) {
            throw new Error(
                `Image reference is not strictly digest-pinned (CODEX-09): "${ref}". ` +
                'docker-compose.ci.yml must reference each image as ":<tag>@sha256:<64-lowercase-hex>" — ' +
                'copy the ready-to-paste line from the bake run summary.',
            );
        }
    }

    return ghcrRefs;
}

function defaultGetComposeImages() {
    const result = spawnSync(
        'docker',
        ['compose', '-f', 'docker-compose.yml', '-f', 'docker-compose.ci.yml', 'config', '--images'],
        { encoding: 'utf8' },
    );
    if (result.error) {
        throw new Error(`Failed to execute docker compose config --images: ${result.error.message}`);
    }
    if (result.status !== 0) {
        throw new Error(
            `docker compose config --images exited ${result.status}: ${(result.stderr || result.stdout || '').trim()}`,
        );
    }
    return result.stdout ?? '';
}

function defaultInspectManifest(ref) {
    const result = spawnSync('docker', ['manifest', 'inspect', ref], { encoding: 'utf8' });
    return !result.error && result.status === 0;
}

export function checkGhcrImages(options = {}) {
    const getComposeImages = options.getComposeImages ?? defaultGetComposeImages;
    const inspectManifest = options.inspectManifest ?? defaultInspectManifest;
    const githubOutputPath = options.githubOutputPath ?? process.env.GITHUB_OUTPUT;
    const logger = options.logger ?? console;

    const refs = validateGhcrImageRefs(getComposeImages());
    let available = true;

    for (const ref of refs) {
        if (inspectManifest(ref)) {
            logger.log(`${ref}: manifest found.`);
        } else {
            available = false;
            logger.warn(
                `::warning::Pre-baked image ${ref} not available. ` +
                'Run bake.yml (Actions -> bake-store-images -> Run workflow), ' +
                'set both GHCR packages to public, then point docker-compose.ci.yml ' +
                'at the new :2.4.8-b<run_number>@sha256:<digest> pin before re-running.',
            );
        }
    }

    if (githubOutputPath) {
        fs.appendFileSync(githubOutputPath, `available=${available}\n`, 'utf8');
    }

    return { refs, available };
}

function isMainModule() {
    if (!process.argv[1]) {
        return false;
    }
    return pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;
}

if (isMainModule()) {
    try {
        checkGhcrImages();
    } catch (err) {
        console.error(`::error::${err instanceof Error ? err.message : String(err)}`);
        process.exit(1);
    }
}
