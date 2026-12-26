/**
 * Controls whether Serenity's `ArtifactArchiver` writes JSON/PNG artefacts to
 * `./docs/reports`. Setting `SERENITY_ARCHIVE=off` (case-insensitive) suppresses
 * archiving during dry-runs (`npm run verify:dry-runs`) so verification never
 * pollutes local reporting directories (Review Risk 7).
 */
export function shouldArchiveArtifacts(envValue: string | undefined = process.env.SERENITY_ARCHIVE): boolean {
    return (envValue ?? '').trim().toLowerCase() !== 'off';
}
