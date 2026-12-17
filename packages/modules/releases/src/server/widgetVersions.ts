import type { Release } from '../types/index'

export interface FirstPublished {
  version: number
  release: Release
}

// Each widget's contents numbered in the order they were first published, version 1, 2…, with the release each came
// in: the versions both the Releases list and a widget's History name. `releases` newest first, as they're listed.
export function widgetVersions(releases: readonly Release[]): Map<string, Map<string, FirstPublished>> {
  const versions = new Map<string, Map<string, FirstPublished>>()
  for (const release of [...releases].reverse())
    for (const { id, hash } of release.widgets) {
      const known = versions.get(id) ?? new Map<string, FirstPublished>()
      versions.set(id, known)
      if (!known.has(hash)) known.set(hash, { version: known.size + 1, release })
    }
  return versions
}
