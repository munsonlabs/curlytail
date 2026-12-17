import type { DescribedRelease, LookPart, Release, ReleaseChanges } from '../types/index'
import { widgetVersions } from './widgetVersions'

const LOOK_PARTS: LookPart[] = ['layouts', 'theme', 'icons', 'extensions']

function releaseChanges(before: Release, release: Release, versionOf: (id: string) => number): ReleaseChanges {
  const then = new Map(before.widgets.map((widget) => [widget.id, widget.hash]))
  const now = new Map(release.widgets.map((widget) => [widget.id, widget.hash]))
  return {
    added: [...now.keys()].filter((id) => !then.has(id)).map((id) => ({ id, version: versionOf(id) })),
    changed: [...now.keys()].filter((id) => then.has(id) && then.get(id) !== now.get(id)).map((id) => ({ id, version: versionOf(id) })),
    removed: [...then.keys()].filter((id) => !now.has(id)).map((id) => ({ id })),
    parts: LOOK_PARTS.filter((part) => before.look[part] !== release.look[part]),
  }
}

// Newest first, as `releases` are; the first release has no changes, as there's nothing before it.
export function describedReleases(releases: readonly Release[]): DescribedRelease[] {
  const versions = widgetVersions(releases)
  const oldestFirst = [...releases].reverse()
  return oldestFirst
    .map((release, at) => {
      const { look: _look, widgets, ...about } = release
      const numbered = widgets.map((widget) => ({ id: widget.id, version: versions.get(widget.id)!.get(widget.hash)!.version }))
      const versionOf = (id: string) => numbered.find((widget) => widget.id === id)!.version
      const before = oldestFirst[at - 1]
      return { ...about, widgets: numbered, ...(before && { changes: releaseChanges(before, release, versionOf) }) }
    })
    .reverse()
}
