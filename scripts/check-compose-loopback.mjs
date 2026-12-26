#!/usr/bin/env node
/**
 * Docker Compose loopback-only port binding guard (CODEX-01 / MAG-MAINT-08 / Review Risk 1).
 *
 * Parses the rendered `docker compose config` YAML across ALL services and
 * asserts that:
 *   1. At least one published port exists (prevents passing vacuously on empty input).
 *   2. EVERY published port across EVERY service explicitly binds `host_ip: 127.0.0.1`
 *      (closing the second-exposed-port bypass where `app` binds loopback while
 *      `db`, `redis`, `opensearch` or `rabbitmq` exposes a port on `0.0.0.0`).
 *
 * Handles both normalised long-form YAML (`docker compose config`) and short-form
 * port mappings (`"127.0.0.1:8080:8000"` / `"3306:3306"`). Node built-ins only.
 */
import { spawnSync } from 'node:child_process';
import * as path from 'node:path';
import { pathToFileURL } from 'node:url';

const LOOPBACK_IPV4 = '127.0.0.1';

function stripQuotes(raw) {
    const trimmed = raw.trim();
    if (
        (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
        (trimmed.startsWith("'") && trimmed.endsWith("'"))
    ) {
        return trimmed.slice(1, -1);
    }
    return trimmed;
}

function stripInlineComment(line) {
    let inSingle = false;
    let inDouble = false;
    for (let i = 0; i < line.length; i += 1) {
        const ch = line[i];
        if (ch === "'" && !inDouble) {
            inSingle = !inSingle;
        } else if (ch === '"' && !inSingle) {
            inDouble = !inDouble;
        } else if (ch === '#' && !inSingle && !inDouble && (i === 0 || /\s/.test(line[i - 1]))) {
            return line.slice(0, i);
        }
    }
    return line;
}

function parseShortPort(service, rawValue) {
    const spec = stripQuotes(rawValue);
    // Strip optional protocol suffix (e.g. "/tcp", "/udp").
    const withoutProto = spec.replace(/\/(tcp|udp)$/i, '');
    // Match IPv4 host_ip:published:target (e.g. 127.0.0.1:8080:8000).
    const ipv4Match = withoutProto.match(/^(\d{1,3}(?:\.\d{1,3}){3}):([^:]+):([^:]+)$/);
    if (ipv4Match) {
        return {
            service,
            hostIp: ipv4Match[1],
            published: ipv4Match[2],
            target: ipv4Match[3],
            raw: spec,
        };
    }
    // Match bracketed IPv6 [::1]:8080:8000.
    const ipv6Match = withoutProto.match(/^(\[[^\]]+\]):([^:]+):([^:]+)$/);
    if (ipv6Match) {
        return {
            service,
            hostIp: ipv6Match[1],
            published: ipv6Match[2],
            target: ipv6Match[3],
            raw: spec,
        };
    }
    // Short form without host_ip (e.g. "8080:8000" or "3306").
    const parts = withoutProto.split(':');
    return {
        service,
        hostIp: undefined,
        published: parts.length >= 2 ? parts[0] : parts[0],
        target: parts.length >= 2 ? parts[1] : parts[0],
        raw: spec,
    };
}

/**
 * Extracts every published port mapping from rendered Compose YAML across all services.
 */
export function parseComposePublishedPorts(composeConfigYaml) {
    const lines = String(composeConfigYaml ?? '').split(/\r?\n/);
    const ports = [];

    let inServices = false;
    let serviceIndent = null;
    let currentService = null;

    let inPorts = false;
    let portsIndent = null;
    let currentPort = null;
    let currentPortDashIndent = null;

    const flushCurrentPort = () => {
        if (!currentPort) {
            return;
        }
        ports.push({
            service: currentPort.service,
            hostIp: currentPort.fields.host_ip,
            published: currentPort.fields.published,
            target: currentPort.fields.target,
        });
        currentPort = null;
        currentPortDashIndent = null;
    };

    for (const rawLine of lines) {
        const cleaned = stripInlineComment(rawLine).replace(/\s+$/, '');
        if (cleaned.trim().length === 0) {
            continue;
        }

        const indent = cleaned.length - cleaned.trimStart().length;
        const trimmed = cleaned.trimStart();

        // Top-level YAML section (indent 0).
        if (indent === 0) {
            flushCurrentPort();
            inPorts = false;
            portsIndent = null;
            currentService = null;
            serviceIndent = null;
            inServices = /^services\s*:/.test(trimmed);
            continue;
        }

        if (!inServices) {
            continue;
        }

        // Leaving an active `ports:` block when dedented to a sibling key or next service.
        if (inPorts) {
            const isListItem = trimmed.startsWith('-');
            if (indent < portsIndent || (indent === portsIndent && !isListItem)) {
                flushCurrentPort();
                inPorts = false;
                portsIndent = null;
            }
        }

        // Detect service name level under `services:`.
        if (serviceIndent === null) {
            const svcMatch = trimmed.match(/^([a-zA-Z0-9_.-]+)\s*:\s*$/);
            if (svcMatch) {
                serviceIndent = indent;
                currentService = svcMatch[1];
            }
            continue;
        }

        if (indent === serviceIndent) {
            flushCurrentPort();
            inPorts = false;
            portsIndent = null;
            const svcMatch = trimmed.match(/^([a-zA-Z0-9_.-]+)\s*:\s*$/);
            currentService = svcMatch ? svcMatch[1] : null;
            continue;
        }

        if (!currentService || indent < serviceIndent) {
            continue;
        }

        // Inside a service block.
        if (!inPorts) {
            if (/^ports\s*:\s*$/.test(trimmed)) {
                inPorts = true;
                portsIndent = indent;
            } else if (/^ports\s*:\s*\[/.test(trimmed)) {
                // Inline flow array: ports: ["8080:8000", ...]
                const inner = trimmed.replace(/^ports\s*:\s*\[/, '').replace(/\]\s*$/, '');
                for (const item of inner.split(',')) {
                    if (item.trim().length > 0) {
                        ports.push(parseShortPort(currentService, item));
                    }
                }
            }
            continue;
        }

        // Inside `ports:` sequence.
        const dashMatch = trimmed.match(/^-\s*(.*)$/);
        if (dashMatch && (currentPortDashIndent === null || indent <= currentPortDashIndent)) {
            flushCurrentPort();
            currentPortDashIndent = indent;
            const rest = dashMatch[1].trim();
            if (rest.length === 0) {
                currentPort = { service: currentService, fields: {} };
                continue;
            }
            const kvMatch = rest.match(/^([a-zA-Z0-9_]+)\s*:\s*(.*)$/);
            // Distinguish `key: value` long syntax from short-form `"8080:8000"` / `8080:8000`.
            if (kvMatch && !/^\d+$/.test(kvMatch[1])) {
                currentPort = {
                    service: currentService,
                    fields: { [kvMatch[1]]: stripQuotes(kvMatch[2]) },
                };
            } else {
                ports.push(parseShortPort(currentService, rest));
                currentPortDashIndent = null;
            }
            continue;
        }

        if (currentPort && indent > currentPortDashIndent) {
            const kvMatch = trimmed.match(/^([a-zA-Z0-9_]+)\s*:\s*(.*)$/);
            if (kvMatch) {
                currentPort.fields[kvMatch[1]] = stripQuotes(kvMatch[2]);
            }
        }
    }

    flushCurrentPort();
    return ports;
}

/**
 * Verifies that at least one published port is declared and that EVERY
 * published port across EVERY service binds `host_ip: 127.0.0.1`.
 */
export function verifyLoopbackOnlyPorts(composeConfigYaml) {
    const ports = parseComposePublishedPorts(composeConfigYaml);

    if (ports.length === 0) {
        throw new Error(
            'Rendered Docker Compose configuration declares 0 published ports — ' +
            'expected the storefront port bound to 127.0.0.1 (CODEX-01 / MAG-MAINT-08).',
        );
    }

    const violations = ports.filter((entry) => entry.hostIp !== LOOPBACK_IPV4);
    if (violations.length > 0) {
        const detail = violations
            .map(
                (v) =>
                    `service "${v.service}" published=${v.published ?? '?'} target=${v.target ?? '?'} ` +
                    `host_ip=${v.hostIp ?? '<unset (0.0.0.0)>'}`,
            )
            .join('; ');
        throw new Error(
            `Docker Compose exposes ${violations.length} non-loopback published port(s) ` +
            `(CODEX-01 / Review Risk 1): ${detail}. Every published port must bind host_ip: 127.0.0.1.`,
        );
    }

    return ports;
}

function defaultRenderComposeConfig() {
    const result = spawnSync(
        'docker',
        ['compose', '-f', 'docker-compose.yml', '-f', 'docker-compose.ci.yml', 'config'],
        { encoding: 'utf8' },
    );
    if (result.error) {
        throw new Error(`Failed to execute docker compose config: ${result.error.message}`);
    }
    if (result.status !== 0) {
        throw new Error(
            `docker compose config exited ${result.status}: ${(result.stderr || result.stdout || '').trim()}`,
        );
    }
    return result.stdout ?? '';
}

function isMainModule() {
    if (!process.argv[1]) {
        return false;
    }
    return pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;
}

if (isMainModule()) {
    try {
        const yaml = defaultRenderComposeConfig();
        const ports = verifyLoopbackOnlyPorts(yaml);
        const summary = ports
            .map((p) => `${p.service}:${p.hostIp}:${p.published}->${p.target}`)
            .join(', ');
        console.log(`Loopback guard OK - all ${ports.length} published port(s) bound to 127.0.0.1 (${summary}).`);
    } catch (err) {
        console.error(`::error::${err instanceof Error ? err.message : String(err)}`);
        process.exit(1);
    }
}
