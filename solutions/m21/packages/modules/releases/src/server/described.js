// Each widget numbered by its contents in the order they were first published: version 1, 2…
function versionsByHash() {
  const versions = new Map()
  return (id, hash) => {
    const known = versions.get(id) ?? new Map()
    versions.set(id, known)
    if (!known.has(hash)) known.set(hash, known.size + 1)
    return known.get(hash)
  }
}

function changesSince(before, release, versionOf) {
  const then = new Map(before.widgets.map((widget) => [widget.id, widget.hash]))
  const now = new Map(release.widgets.map((widget) => [widget.id, widget.hash]))
  return {
    added: [...now.keys()].filter((id) => !then.has(id)).map((id) => ({ id, version: versionOf(id) })),
    changed: [...now.keys()].filter((id) => then.has(id) && then.get(id) !== now.get(id)).map((id) => ({ id, version: versionOf(id) })),
    removed: [...then.keys()].filter((id) => !now.has(id)).map((id) => ({ id })),
  }
}

/** Releases as a list shows them, newest first: each widget with its version, and past the first, what changed since the one before. */
export function describedReleases(releases) {
  const numberFor = versionsByHash()
  const oldestFirst = [...releases].reverse()
  return oldestFirst
    .map((release, at) => {
      const widgets = release.widgets.map((widget) => ({ id: widget.id, version: numberFor(widget.id, widget.hash) }))
      const versionOf = (id) => widgets.find((widget) => widget.id === id).version
      const before = oldestFirst[at - 1]
      return { ...release, widgets, ...(before && { changes: changesSince(before, release, versionOf) }) }
    })
    .reverse()
}
