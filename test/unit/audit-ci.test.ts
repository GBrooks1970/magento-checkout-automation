import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { importRepoScript } from './_mjs-loader';

interface AuditCiModule {
    evaluateAuditOutput: (
        stdout: string,
        stderr?: string,
    ) => { status: 'ok' | 'fail' | 'inconclusive'; exitCode: number; message: string; detail?: string };
    runAuditGate: (options: {
        runAudit: () => { stdout: string; stderr: string };
        sleep: (ms: number) => void;
        maxAttempts?: number;
        retryDelayMs?: number;
        failClosed?: boolean;
        logger?: { log: (m: string) => void; warn: (m: string) => void; error: (m: string) => void };
    }) => { status: 'ok' | 'fail' | 'inconclusive'; exitCode: number; attempts: number; message: string };
}

const silentLogger = () => {
    const entries = { log: [] as string[], warn: [] as string[], error: [] as string[] };
    return {
        entries,
        logger: {
            log: (m: string) => entries.log.push(m),
            warn: (m: string) => entries.warn.push(m),
            error: (m: string) => entries.error.push(m),
        },
    };
};

describe('scripts/audit-ci.mjs (MAG-MAINT-06 / Decision M-3(a) fail-closed gate)', () => {
    test('negative control: empty stdout exhausts 3 retries and fails closed (exit 1)', async () => {
        const mod = await importRepoScript<AuditCiModule>('scripts/audit-ci.mjs');
        const { entries, logger } = silentLogger();
        let calls = 0;

        const result = mod.runAuditGate({
            runAudit: () => {
                calls += 1;
                return { stdout: '', stderr: '' };
            },
            sleep: () => {},
            logger,
        });

        assert.equal(calls, 3);
        assert.equal(result.attempts, 3);
        assert.equal(result.status, 'inconclusive');
        assert.equal(result.exitCode, 1);
        assert.match(entries.error[0] ?? '', /audit:ci FAIL - npm audit was inconclusive after 3 attempt/);
    });

    test('negative control: non-JSON HTML 502 output fails closed (exit 1)', async () => {
        const mod = await importRepoScript<AuditCiModule>('scripts/audit-ci.mjs');
        const { logger } = silentLogger();

        const result = mod.runAuditGate({
            runAudit: () => ({ stdout: '<html>502 Bad Gateway</html>', stderr: '502 Bad Gateway' }),
            sleep: () => {},
            logger,
        });

        assert.equal(result.status, 'inconclusive');
        assert.equal(result.exitCode, 1);
        assert.equal(result.attempts, 3);
    });

    test('negative control: empty JSON object "{}" missing metadata.vulnerabilities fails closed (exit 1)', async () => {
        const mod = await importRepoScript<AuditCiModule>('scripts/audit-ci.mjs');
        const { logger } = silentLogger();

        const evaluation = mod.evaluateAuditOutput('{}', '');
        assert.equal(evaluation.status, 'inconclusive');
        assert.match(evaluation.detail ?? '', /missing or malformed metadata\.vulnerabilities/);

        const result = mod.runAuditGate({
            runAudit: () => ({ stdout: '{}', stderr: '' }),
            sleep: () => {},
            logger,
        });
        assert.equal(result.exitCode, 1);
        assert.equal(result.attempts, 3);
    });

    test('negative control: valid JSON with 1 high advisory fails immediately on attempt 1 (exit 1)', async () => {
        const mod = await importRepoScript<AuditCiModule>('scripts/audit-ci.mjs');
        const { entries, logger } = silentLogger();
        let calls = 0;

        const highReport = JSON.stringify({
            metadata: { vulnerabilities: { critical: 0, high: 1, moderate: 0, low: 0 } },
            vulnerabilities: {
                minimatch: { severity: 'high' },
            },
        });

        const result = mod.runAuditGate({
            runAudit: () => {
                calls += 1;
                return { stdout: highReport, stderr: '' };
            },
            sleep: () => {},
            logger,
        });

        assert.equal(calls, 1);
        assert.equal(result.status, 'fail');
        assert.equal(result.exitCode, 1);
        assert.match(entries.error[0] ?? '', /1 high advisory\(ies\): minimatch \(high\)/);
    });

    test('positive control: valid JSON with 0 high/critical exits 0 and succeeds after transient retry', async () => {
        const mod = await importRepoScript<AuditCiModule>('scripts/audit-ci.mjs');
        const { entries, logger } = silentLogger();
        let calls = 0;

        const cleanReport = JSON.stringify({
            metadata: { vulnerabilities: { critical: 0, high: 0, moderate: 0, low: 0 } },
            vulnerabilities: {},
        });

        const result = mod.runAuditGate({
            runAudit: () => {
                calls += 1;
                if (calls < 2) {
                    return { stdout: '', stderr: 'npm error 503 Service Unavailable' };
                }
                return { stdout: cleanReport, stderr: '' };
            },
            sleep: () => {},
            logger,
        });

        assert.equal(calls, 2);
        assert.equal(result.status, 'ok');
        assert.equal(result.exitCode, 0);
        assert.match(entries.log[0] ?? '', /audit:ci OK - 0 high\/critical/);
    });
});
