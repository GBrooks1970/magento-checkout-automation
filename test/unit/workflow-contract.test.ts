import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';

const REPO_ROOT = path.resolve(__dirname, '..', '..');

const SHA_PINNED_USES = /^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+(?:\/[a-zA-Z0-9_.-]+)?@[a-f0-9]{40}$/;
const DIGEST_PINNED_IMAGE = /@sha256:[a-f0-9]{64}$/;

/**
 * Validates that every `uses:` entry in a workflow YAML is pinned to a full
 * 40-character lowercase commit SHA (CODEX-08 / Theme 5).
 */
export function assertWorkflowActionsShaPinned(workflowYaml: string, fileName: string): number {
    const matches = [...workflowYaml.matchAll(/^\s*-?\s*uses:\s*([^\s#]+)/gm)];
    assert.ok(matches.length > 0, `${fileName} must declare at least one uses: action`);
    for (const match of matches) {
        const ref = match[1].trim();
        if (!SHA_PINNED_USES.test(ref)) {
            throw new Error(
                `${fileName} contains unpinned GitHub Action reference "${ref}" — ` +
                'every action must be pinned to a full 40-character commit SHA (CODEX-08).',
            );
        }
    }
    return matches.length;
}

/**
 * Validates that `ci.yml`'s `audit` job invokes `npm run verify` (Review Risk 1).
 */
export function assertCiAuditJobRunsVerify(ciWorkflowYaml: string): void {
    const lines = ciWorkflowYaml.split(/\r?\n/);
    const startIdx = lines.findIndex((line) => /^  audit:\s*$/.test(line));
    if (startIdx === -1) {
        throw new Error('ci.yml is missing the required `audit` job.');
    }
    const bodyLines: string[] = [];
    for (let i = startIdx + 1; i < lines.length; i += 1) {
        if (/^  [a-zA-Z0-9_-]+:\s*$/.test(lines[i])) {
            break;
        }
        bodyLines.push(lines[i]);
    }
    const auditBody = bodyLines.join('\n');
    if (!/\brun:\s*npm run verify\b/.test(auditBody)) {
        throw new Error(
            'ci.yml `audit` job does not invoke `npm run verify` — TypeScript compilation ' +
            'and counted dry-runs would be omitted from CI (Review Risk 1).',
        );
    }
}

/**
 * Validates that every container `image:` / `FROM` line carries an immutable
 * `@sha256:<64-hex>` digest pin (M-4(a) / CODEX-09).
 */
export function assertImagesDigestPinned(content: string, fileName: string): number {
    const refs: string[] = [];
    for (const match of content.matchAll(/^\s*(?:image:|FROM)\s+([^\r\n#]+)/gm)) {
        refs.push(match[1].trim());
    }
    assert.ok(refs.length > 0, `${fileName} must declare at least one image reference`);
    for (const ref of refs) {
        if (!DIGEST_PINNED_IMAGE.test(ref)) {
            throw new Error(
                `${fileName} contains unpinned container image "${ref}" — expected @sha256:<64-lowercase-hex>.`,
            );
        }
    }
    return refs.length;
}

describe('Workflow & container supply-chain contract (Review Risk 1 & Theme 5)', () => {
    test('negative control: rejects an unpinned actions/checkout@v7 tag', () => {
        const badWorkflow = `
jobs:
  audit:
    steps:
      - uses: actions/checkout@v7
`;
        assert.throws(
            () => assertWorkflowActionsShaPinned(badWorkflow, 'bad.yml'),
            /unpinned GitHub Action reference "actions\/checkout@v7"/,
        );
    });

    test('negative control: rejects an audit job missing `npm run verify`', () => {
        const badCi = `
jobs:
  audit:
    runs-on: ubuntu-latest
    steps:
      - run: npm run test:unit
      - run: npm run audit:ci
  test:
    runs-on: ubuntu-24.04
`;
        assert.throws(
            () => assertCiAuditJobRunsVerify(badCi),
            /audit.*does not invoke `npm run verify`/,
        );
    });

    test('negative control: rejects a mutable container tag without @sha256 digest', () => {
        assert.throws(
            () => assertImagesDigestPinned('FROM mariadb:11.4\n', 'Dockerfile.bad'),
            /unpinned container image "mariadb:11\.4"/,
        );
    });

    test('positive control: all live workflows use 40-char SHAs, .nvmrc, npm run verify, and no FORCE_JAVASCRIPT_ACTIONS_TO_NODE24', () => {
        const workflowsDir = path.join(REPO_ROOT, '.github', 'workflows');
        const files = ['ci.yml', 'bake.yml', 'dependency-audit.yml'];

        for (const name of files) {
            const content = fs.readFileSync(path.join(workflowsDir, name), 'utf8');
            assertWorkflowActionsShaPinned(content, name);
            assert.doesNotMatch(
                content,
                /FORCE_JAVASCRIPT_ACTIONS_TO_NODE24/,
                `${name} should no longer carry the obsolete Node 24 force workaround`,
            );
            assert.match(
                content,
                /persist-credentials:\s*false/,
                `${name} must set persist-credentials: false on checkout`,
            );
        }

        const ciYaml = fs.readFileSync(path.join(workflowsDir, 'ci.yml'), 'utf8');
        assertCiAuditJobRunsVerify(ciYaml);
        assert.match(ciYaml, /node-version-file:\s*'\.nvmrc'/);
        assert.match(ciYaml, /node scripts\/check-ghcr-images\.mjs/);
        assert.match(ciYaml, /node scripts\/check-compose-loopback\.mjs/);
        assert.match(ciYaml, /node scripts\/check-serenity-reports\.mjs/);
        // Preserve Item #15 non-blocking exploratory posture verbatim.
        assert.match(ciYaml, /continue-on-error:\s*\$\{\{\s*matrix\.browser != 'chromium'\s*\}\}/);
        assert.match(ciYaml, /timeout-minutes:\s*5/);

        const depAuditYaml = fs.readFileSync(path.join(workflowsDir, 'dependency-audit.yml'), 'utf8');
        assert.match(depAuditYaml, /cron:\s*'0 6 \* \* 1'/);
        assert.match(depAuditYaml, /npm audit --package-lock-only --omit=dev/);
        assert.match(depAuditYaml, /npm run audit:ci/);
    });

    test('positive control: all Compose services and Dockerfiles are digest-pinned (M-4(a) / CODEX-09)', () => {
        const targets = [
            { file: 'docker-compose.yml', expectedCount: 6 },
            { file: 'docker-compose.ci.yml', expectedCount: 2 },
            { file: 'Dockerfile.store-app', expectedCount: 1 },
            { file: 'Dockerfile.store-db', expectedCount: 1 },
        ];
        for (const { file, expectedCount } of targets) {
            const content = fs.readFileSync(path.join(REPO_ROOT, file), 'utf8');
            const count = assertImagesDigestPinned(content, file);
            assert.equal(count, expectedCount, `${file} image count`);
        }
    });
});
