import type { DescribedRelease, LookPart, Release, ReleaseChanges } from '../types/index'

const LOOK_PARTS: LookPart[] = ['layouts', 'theme', 'icons', 'extensions']

// Each widget numbered by its contents in the order they were first published: version 1, 2…
function versionsByHash() {
  const versions = new Map<string, Map<string, number>>()
  return (id: string, hash: string): number => {
    const known = versions.get(id) ?? new Map<string, number>()
    versions.set(id, known)
    if (!known.has(hash)) known.set(hash, known.size + 1)
    return known.get(hash)!
  }
}

function changesSince(before: Release, release: Release, versionOf: (id: string) => number): ReleaseChanges {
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
  const numberFor = versionsByHash()
  const oldestFirst = [...releases].reverse()
  return oldestFirst
    .map((release, at) => {
      const { look: _look, widgets, ...about } = release
      const numbered = widgets.map((widget) => ({ id: widget.id, version: numberFor(widget.id, widget.hash) }))
      const versionOf = (id: string) => numbered.find((widget) => widget.id === id)!.version
      const before = oldestFirst[at - 1]
      return { ...about, widgets: numbered, ...(before && { changes: changesSince(before, release, versionOf) }) }
    })
    .reverse()
}
