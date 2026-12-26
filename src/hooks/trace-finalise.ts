import * as fs from 'node:fs';
import * as path from 'node:path';
import { traceDisposition, videoDisposition } from '../config/artifact-retention';

export interface TraceableContext {
    tracing: {
        stop(options?: { path?: string }): Promise<void>;
    };
    close(): Promise<void>;
}

export interface RecordedVideo {
    path(): Promise<string>;
}

export interface FinaliseTraceOptions {
    context: TraceableContext;
    video: RecordedVideo | null;
    failed: boolean;
    slug: string;
    tracesDir: string;
    videosDir: string;
    renameFile?: (oldPath: string, newPath: string) => void;
    unlinkFile?: (filePath: string) => void;
}

/**
 * Parses `TRACE` env var and warns on stderr if an unrecognised non-empty value
 * is supplied (e.g. `TRACE=true`), avoiding silent zero-artefact typos (Review Risk 8).
 */
export function resolveTraceOnFailure(
    envValue: string | undefined = process.env.TRACE,
    warn: (message: string) => void = console.warn,
): boolean {
    const raw = (envValue ?? '').trim();
    if (raw.length === 0) {
        return false;
    }
    const normalised = raw.toLowerCase();
    if (normalised === 'on-failure') {
        return true;
    }
    if (normalised === 'off') {
        return false;
    }
    warn(
        `[browser.hooks] Unrecognised TRACE="${raw}" — expected "on-failure" or "off" (or unset). ` +
        'Defaulting to tracing OFF.',
    );
    return false;
}

/**
 * Finalises a per-scenario traced Playwright context safely (Review Risk 8):
 * wraps `context.tracing.stop(...)` inside `try/finally` so `context.close()`
 * ALWAYS executes (preventing context leaks and unflushed videos even if
 * `tracing.stop()` rejects after a browser/target crash).
 */
export async function finaliseTracedScenario(options: FinaliseTraceOptions): Promise<void> {
    const {
        context,
        video,
        failed,
        slug,
        tracesDir,
        videosDir,
        renameFile = fs.renameSync,
        unlinkFile = fs.unlinkSync,
    } = options;

    try {
        if (traceDisposition(failed) === 'retain') {
            await context.tracing.stop({ path: path.join(tracesDir, `${slug}.zip`) });
        } else {
            await context.tracing.stop();
        }
    } finally {
        await context.close();
    }

    if (!video) {
        return;
    }

    const recordedPath = await video.path();
    if (videoDisposition(true, failed) === 'retain') {
        renameFile(recordedPath, path.join(videosDir, `${slug}.webm`));
    } else {
        unlinkFile(recordedPath);
    }
}
