import type { Channels, DescribedRelease } from '../types/index'
import { shortVersion } from '../versions'

export const CHANGE_LABELS = { changed: 'changed', part: 'changed', added: 'new', removed: 'removed' } as const

export interface ShownChange {
  id: string
  kind: keyof typeof CHANGE_LABELS
  version?: number
}

export const changeList = (changes: DescribedRelease['changes']): ShownChange[] =>
  changes
    ? [
        ...changes.changed.map((widget) => ({ id: widget.id, version: widget.version, kind: 'changed' as const })),
        ...changes.added.map((widget) => ({ id: widget.id, version: widget.version, kind: 'added' as const })),
        ...changes.removed.map((widget) => ({ id: widget.id, kind: 'removed' as const })),
        ...changes.parts.map((part) => ({ id: part, kind: 'part' as const })),
      ]
    : []

export interface InstalledBuild {
  version?: string
  label?: string
}

// The build a release was made for against the one installed now: when they differ, making it live checks it again.
export function releaseApp(release: Pick<DescribedRelease, 'build' | 'buildLabel'>, installed?: InstalledBuild) {
  if (!release.build) return undefined
  return {
    made: release.buildLabel ?? shortVersion(release.build),
    madeVersion: shortVersion(release.build),
    installed: installed?.version && (installed.label ?? shortVersion(installed.version)),
    other: !!installed?.version && release.build !== installed.version,
  }
}

export const releaseShown = (release: DescribedRelease, { channels, installed }: { channels: Channels; installed?: InstalledBuild }) => ({
  app: releaseApp(release, installed),
  changes: changeList(release.changes),
  live: channels.live?.release === release.number,
  preview: channels.preview?.release === release.number,
})
