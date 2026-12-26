import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { importRepoScript } from './_mjs-loader';

interface VerifyDryRunsModule {
    assertDryRunCount: (profile: string, output: string, expected: number) => number;
    loadExpectedCounts: () => { defaultScenarios: number; smokeScenarios: number; serenityReportDocuments: number };
}

interface CheckGhcrModule {
    validateGhcrImageRefs: (lines: string | string[]) => string[];
    checkGhcrImages: (options: {
        getComposeImages: () => string;
        inspectManifest: (ref: string) => boolean;
        githubOutputPath?: string;
        logger?: { log: (m: string) => void; warn: (m: string) => void };
    }) => { refs: string[]; available: boolean };
}

interface CheckSerenityModule {
    verifySerenityReportDir: (dir: string, expectedCount?: number) => { count: number; files: string[] };
}

interface CheckLoopbackModule {
    verifyLoopbackOnlyPorts: (yaml: string) => Array<{ service: string; hostIp?: string; published?: string }>;
}

const VALID_DIGEST_A = 'a'.repeat(64);
const VALID_DIGEST_B = 'b'.repeat(64);
const REPO_ROOT = path.resolve(__dirname, '..', '..');

function withTempDir(fn: (dir: string) => void) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'magento-verdict-test-'));
    try {
        fn(dir);
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
}

describe('scripts/verify-dry-runs.mjs (MAG-MAINT-03 negative controls)', () => {
    test('rejects wrong scenario counts (11 vs 12 default; 6 vs 7 smoke)', async () => {
        const mod = await importRepoScript<VerifyDryRunsModule>('scripts/verify-dry-runs.mjs');
        assert.throws(
            () => mod.assertDryRunCount('default', '11 scenarios (11 skipped)\n90 steps (90 skipped)\n', 12),
            /profile "default" discovered 11 scenario\(s\), expected exactly 12/,
        );
        assert.throws(
            () => mod.assertDryRunCount('smoke', '6 scenarios (6 skipped)\n40 steps (40 skipped)\n', 7),
            /profile "smoke" discovered 6 scenario\(s\), expected exactly 7/,
        );
    });

    test('rejects undefined steps, ambiguous steps, and missing summary lines', async () => {
        const mod = await importRepoScript<VerifyDryRunsModule>('scripts/verify-dry-runs.mjs');
        assert.throws(
            () => mod.assertDryRunCount('default', '12 scenarios (1 undefined, 11 skipped)\n94 steps\n', 12),
            /undefined step/i,
        );
        assert.throws(
            () => mod.assertDryRunCount('default', '12 scenarios (1 ambiguous, 11 skipped)\n94 steps\n', 12),
            /ambiguous step/i,
        );
        assert.throws(
            () => mod.assertDryRunCount('default', 'No summary emitted at all\n', 12),
            /missing the Cucumber scenario summary line/i,
        );
    });

    test('accepts exact matching counts and config/expected-counts.json contract', async () => {
        const mod = await importRepoScript<VerifyDryRunsModule>('scripts/verify-dry-runs.mjs');
        const counts = mod.loadExpectedCounts();
        assert.deepEqual(counts, { defaultScenarios: 12, smokeScenarios: 7, serenityReportDocuments: 10 });
        assert.equal(mod.assertDryRunCount('default', '12 scenarios (12 skipped)\n118 steps (118 skipped)\n', 12), 12);
        assert.equal(mod.assertDryRunCount('smoke', '7 scenarios (7 skipped)\n57 steps (57 skipped)\n', 7), 7);
    });
});

describe('scripts/check-ghcr-images.mjs (MAG-MAINT-07 negative controls)', () => {
    test('rejects 1 image, 3 images, bare tags, and truncated 32-hex digests', async () => {
        const mod = await importRepoScript<CheckGhcrModule>('scripts/check-ghcr-images.mjs');
        const validA = `ghcr.io/gbrooks1970/magento-checkout-automation/magento-store-app:2.4.8-b24@sha256:${VALID_DIGEST_A}`;
        const validB = `ghcr.io/gbrooks1970/magento-checkout-automation/magento-store-db:2.4.8-b24@sha256:${VALID_DIGEST_B}`;

        assert.throws(() => mod.validateGhcrImageRefs([validA]), /Expected exactly 2 ghcr\.io image references.*found 1/);
        assert.throws(
            () => mod.validateGhcrImageRefs([validA, validB, validA]),
            /Expected exactly 2 ghcr\.io image references.*found 3/,
        );
        assert.throws(
            () => mod.validateGhcrImageRefs([validA, 'ghcr.io/gbrooks1970/magento-checkout-automation/magento-store-db:2.4.8-b24']),
            /not strictly digest-pinned/,
        );
        assert.throws(
            () =>
                mod.validateGhcrImageRefs([
                    validA,
                    `ghcr.io/gbrooks1970/magento-checkout-automation/magento-store-db:2.4.8-b24@sha256:${'a'.repeat(32)}`,
                ]),
            /not strictly digest-pinned/,
        );
    });

    test('accepts 2 digest-pinned GHCR refs and reports manifest availability to GITHUB_OUTPUT', async () => {
        const mod = await importRepoScript<CheckGhcrModule>('scripts/check-ghcr-images.mjs');
        const validA = `ghcr.io/gbrooks1970/magento-checkout-automation/magento-store-app:2.4.8-b24@sha256:${VALID_DIGEST_A}`;
        const validB = `ghcr.io/gbrooks1970/magento-checkout-automation/magento-store-db:2.4.8-b24@sha256:${VALID_DIGEST_B}`;
        const composeOut = ['markoshust/magento-nginx:1.28-0', validA, validB, 'valkey/valkey:8.1-alpine'].join('\n');

        withTempDir((dir) => {
            const outFile = path.join(dir, 'github-output.txt');
            const silent = { log: () => {}, warn: () => {} };

            const found = mod.checkGhcrImages({
                getComposeImages: () => composeOut,
                inspectManifest: () => true,
                githubOutputPath: outFile,
                logger: silent,
            });
            assert.equal(found.available, true);
            assert.equal(found.refs.length, 2);
            assert.match(fs.readFileSync(outFile, 'utf8'), /available=true/);

            const missing = mod.checkGhcrImages({
                getComposeImages: () => composeOut,
                inspectManifest: (ref) => ref === validA,
                logger: silent,
            });
            assert.equal(missing.available, false);
        });
    });
});

describe('scripts/check-serenity-reports.mjs (MAG-MAINT-07 negative controls)', () => {
    test('rejects missing dir, empty dir, 0-byte file, invalid JSON, empty object {}, and short count (9 vs 10)', async () => {
        const mod = await importRepoScript<CheckSerenityModule>('scripts/check-serenity-reports.mjs');

        assert.throws(
            () => mod.verifySerenityReportDir(path.join(os.tmpdir(), 'non-existent-serenity-dir-xyz'), 10),
            /does not exist/,
        );

        withTempDir((dir) => {
            assert.throws(() => mod.verifySerenityReportDir(dir, 10), /contains 0 Serenity JSON/);

            // Write 9 valid files -> short count fails
            for (let i = 1; i <= 9; i += 1) {
                fs.writeFileSync(path.join(dir, `scenario-${i}.json`), JSON.stringify({ name: `S${i}` }), 'utf8');
            }
            assert.throws(() => mod.verifySerenityReportDir(dir, 10), /contains 9 valid Serenity JSON.*expected exactly 10/);

            // 10th file 0 bytes -> fails
            const tenth = path.join(dir, 'scenario-10.json');
            fs.writeFileSync(tenth, '', 'utf8');
            assert.throws(() => mod.verifySerenityReportDir(dir, 10), /empty \(0 bytes\)/);

            // 10th file invalid JSON -> fails
            fs.writeFileSync(tenth, '{broken json', 'utf8');
            assert.throws(() => mod.verifySerenityReportDir(dir, 10), /invalid JSON/);

            // 10th file empty JSON object {} -> fails
            fs.writeFileSync(tenth, '{}', 'utf8');
            assert.throws(() => mod.verifySerenityReportDir(dir, 10), /non-empty JSON object/);

            // 10th file valid JSON object -> passes
            fs.writeFileSync(tenth, JSON.stringify({ name: 'S10' }), 'utf8');
            const ok = mod.verifySerenityReportDir(dir, 10);
            assert.equal(ok.count, 10);
        });
    });
});

describe('scripts/check-compose-loopback.mjs (MAG-MAINT-08 / Review Risk 1 negative controls)', () => {
    test('rejects missing host_ip on app, second-exposed-port bypass on db, and 0 published ports', async () => {
        const mod = await importRepoScript<CheckLoopbackModule>('scripts/check-compose-loopback.mjs');

        const missingHostIp = `
services:
  app:
    ports:
      - mode: ingress
        target: 8000
        published: "8080"
        protocol: tcp
`;
        assert.throws(() => mod.verifyLoopbackOnlyPorts(missingHostIp), /service "app".*host_ip=<unset/);

        const secondExposedPortBypass = `
services:
  app:
    ports:
      - mode: ingress
        host_ip: 127.0.0.1
        target: 8000
        published: "8080"
        protocol: tcp
  db:
    ports:
      - mode: ingress
        target: 3306
        published: "3306"
        protocol: tcp
`;
        assert.throws(
            () => mod.verifyLoopbackOnlyPorts(secondExposedPortBypass),
            /service "db".*published=3306.*host_ip=<unset/,
        );

        const zeroPorts = `
services:
  app:
    image: markoshust/magento-nginx:1.28-0
`;
        assert.throws(() => mod.verifyLoopbackOnlyPorts(zeroPorts), /0 published ports/);

        const shortFormExposed = `
services:
  app:
    ports:
      - "127.0.0.1:8080:8000"
  redis:
    ports:
      - "6379:6379"
`;
        assert.throws(() => mod.verifyLoopbackOnlyPorts(shortFormExposed), /service "redis"/);
    });

    test('accepts loopback-only rendered config and the live repository docker-compose.yml', async () => {
        const mod = await importRepoScript<CheckLoopbackModule>('scripts/check-compose-loopback.mjs');

        const renderedGood = `
name: magento-checkout-automation
services:
  app:
    ports:
      - mode: ingress
        host_ip: 127.0.0.1
        target: 8000
        published: "8080"
        protocol: tcp
  db:
    image: mariadb:11.4
volumes:
  appdata: {}
`;
        const checked = mod.verifyLoopbackOnlyPorts(renderedGood);
        assert.equal(checked.length, 1);
        assert.equal(checked[0].service, 'app');
        assert.equal(checked[0].hostIp, '127.0.0.1');

        const repoCompose = fs.readFileSync(path.join(REPO_ROOT, 'docker-compose.yml'), 'utf8');
        const repoChecked = mod.verifyLoopbackOnlyPorts(repoCompose);
        assert.equal(repoChecked.length, 1);
        assert.equal(repoChecked[0].hostIp, '127.0.0.1');
    });
});
