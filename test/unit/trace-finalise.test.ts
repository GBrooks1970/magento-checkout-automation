import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import * as path from 'node:path';
import { finaliseTracedScenario, resolveTraceOnFailure } from '../../src/hooks/trace-finalise';

describe('finaliseTracedScenario & resolveTraceOnFailure (Review Risk 8)', () => {
    test('negative control: context.close() STILL runs inside finally when tracing.stop() rejects', async () => {
        let closeCount = 0;
        const crashingContext = {
            tracing: {
                stop: async () => {
                    throw new Error('Target page, context or browser has been closed');
                },
            },
            close: async () => {
                closeCount += 1;
            },
        };

        await assert.rejects(
            () =>
                finaliseTracedScenario({
                    context: crashingContext,
                    video: null,
                    failed: true,
                    slug: 'crashed-scenario-12345678',
                    tracesDir: 'docs/reports/traces',
                    videosDir: 'docs/reports/videos',
                }),
            /browser has been closed/,
        );

        assert.equal(closeCount, 1, 'context.close() must execute in finally even when tracing.stop() throws');
    });

    test('retains trace and video on failure, and discards both on pass', async () => {
        const events: string[] = [];
        const stubContext = {
            tracing: {
                stop: async (opts?: { path?: string }) => {
                    events.push(opts?.path ? `trace:save:${path.basename(opts.path)}` : 'trace:discard');
                },
            },
            close: async () => {
                events.push('context:close');
            },
        };
        const stubVideo = { path: async () => '/tmp/raw-video.webm' };

        await finaliseTracedScenario({
            context: stubContext,
            video: stubVideo,
            failed: true,
            slug: 'failed-case-aaaa1111',
            tracesDir: 'docs/reports/traces',
            videosDir: 'docs/reports/videos',
            renameFile: (_from, to) => events.push(`video:rename:${path.basename(to)}`),
            unlinkFile: () => events.push('video:unlink'),
        });
        assert.deepEqual(events, [
            'trace:save:failed-case-aaaa1111.zip',
            'context:close',
            'video:rename:failed-case-aaaa1111.webm',
        ]);

        events.length = 0;
        await finaliseTracedScenario({
            context: stubContext,
            video: stubVideo,
            failed: false,
            slug: 'passed-case-bbbb2222',
            tracesDir: 'docs/reports/traces',
            videosDir: 'docs/reports/videos',
            renameFile: () => events.push('video:rename'),
            unlinkFile: () => events.push('video:unlink'),
        });
        assert.deepEqual(events, ['trace:discard', 'context:close', 'video:unlink']);
    });

    test('resolveTraceOnFailure warns on unrecognised non-empty TRACE values and returns false', () => {
        const warnings: string[] = [];
        assert.equal(resolveTraceOnFailure('on-failure', (m) => warnings.push(m)), true);
        assert.equal(resolveTraceOnFailure('ON-FAILURE', (m) => warnings.push(m)), true);
        assert.equal(resolveTraceOnFailure('off', (m) => warnings.push(m)), false);
        assert.equal(resolveTraceOnFailure(undefined, (m) => warnings.push(m)), false);
        assert.equal(warnings.length, 0);

        assert.equal(resolveTraceOnFailure('true', (m) => warnings.push(m)), false);
        assert.equal(warnings.length, 1);
        assert.match(warnings[0], /Unrecognised TRACE="true"/);
    });
});
