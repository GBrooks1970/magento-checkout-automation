import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { normaliseBaseUrl } from '../../src/config/base-url';
import { shouldArchiveArtifacts } from '../../src/config/serenity-archive';
import { importRepoScript } from './_mjs-loader';

interface CleanReportsModule {
    cleanReportsDir: (dir: string) => { removedFiles: number; removedDirs: number; preserved: string[] };
}

interface VerifyDryRunsModule {
    verifyAllDryRuns: (options?: { logger?: { log: (m: string) => void } }) => { default: number; smoke: number };
}

const REPO_ROOT = path.resolve(__dirname, '..', '..');

describe('normaliseBaseUrl (trailing-slash safety, Risk 4)', () => {
    test('strips one or more trailing slashes and defaults when empty', () => {
        assert.equal(normaliseBaseUrl('http://localhost:8080/'), 'http://localhost:8080');
        assert.equal(normaliseBaseUrl('http://magento.test:8080///'), 'http://magento.test:8080');
        assert.equal(normaliseBaseUrl('  http://localhost:8080/store/  '), 'http://localhost:8080/store');
        assert.equal(normaliseBaseUrl(undefined), 'http://localhost:8080');
        assert.equal(normaliseBaseUrl('   '), 'http://localhost:8080');
    });
});

describe('shouldArchiveArtifacts & scripts/clean-reports.mjs (Risk 7 report hygiene)', () => {
    test('SERENITY_ARCHIVE=off disables ArtifactArchiver case-insensitively', () => {
        assert.equal(shouldArchiveArtifacts('off'), false);
        assert.equal(shouldArchiveArtifacts(' OFF '), false);
        assert.equal(shouldArchiveArtifacts(undefined), true);
        assert.equal(shouldArchiveArtifacts('on'), true);
    });

    test('cleanReportsDir removes .json, .png, traces/, videos/ while strictly preserving .gitkeep', async () => {
        const mod = await importRepoScript<CleanReportsModule>('scripts/clean-reports.mjs');
        const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'magento-clean-reports-'));
        try {
            fs.writeFileSync(path.join(dir, '.gitkeep'), '', 'utf8');
            fs.writeFileSync(path.join(dir, 'scenario-1.json'), '{"name":"s1"}', 'utf8');
            fs.writeFileSync(path.join(dir, 'photo-1.png'), 'pngbytes', 'utf8');
            fs.mkdirSync(path.join(dir, 'traces'));
            fs.writeFileSync(path.join(dir, 'traces', 'trace.zip'), 'zip', 'utf8');
            fs.mkdirSync(path.join(dir, 'videos'));
            fs.writeFileSync(path.join(dir, 'videos', 'video.webm'), 'webm', 'utf8');

            const res = mod.cleanReportsDir(dir);
            assert.equal(res.removedFiles, 2);
            assert.equal(res.removedDirs, 2);
            assert.deepEqual(fs.readdirSync(dir), ['.gitkeep']);
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });

    test('negative control: verify-dry-runs adds 0 files to docs/reports/ (SERENITY_ARCHIVE=off)', async () => {
        const mod = await importRepoScript<VerifyDryRunsModule>('scripts/verify-dry-runs.mjs');
        const reportsDir = path.join(REPO_ROOT, 'docs', 'reports');
        const before = fs.existsSync(reportsDir) ? fs.readdirSync(reportsDir).sort() : [];

        const counts = mod.verifyAllDryRuns({ logger: { log: () => {} } });
        assert.deepEqual(counts, { default: 12, smoke: 7 });

        const after = fs.existsSync(reportsDir) ? fs.readdirSync(reportsDir).sort() : [];
        assert.deepEqual(after, before);
    });
});
