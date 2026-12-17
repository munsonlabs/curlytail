import { ServerError } from '@curlytail/sdk/server'
import type { Definition, LayoutDefinition, LibraryIndex } from '@curlytail/core'
import type { ReleaseDrawn, ReleasesStore } from '../types/index'
import { versionFolder } from './releases'

export interface ReleaseRead extends ReleaseDrawn {
  index: LibraryIndex
}

// A release as it was published, read from its folder: its index, its widgets, its layouts and the build it was for.
export function releaseReading(store: ReleasesStore) {
  async function readRelease(id: string, number: number): Promise<ReleaseRead | undefined> {
    const folder = versionFolder(number)
    const files = store.published(id)
    const index = await files.readJson<(LibraryIndex & { build?: string; buildLabel?: string }) | undefined>(`${folder}/index.json`, undefined)
    if (!index) return undefined
    const widgets = await Promise.all(index.widgets.map((entry) => files.readJson<Definition | undefined>(`${folder}/${entry.file}`, undefined)))
    const layouts = index.layouts ? await files.readJson<LayoutDefinition[]>(`${folder}/${index.layouts}`, []) : []
    const { build, buildLabel } = index
    return {
      index,
      widgets: widgets.filter((widget): widget is Definition => !!widget),
      layouts,
      ...(build && { build }),
      ...(buildLabel && { buildLabel }),
    }
  }

  async function releaseOf(id: string, number: number): Promise<ReleaseRead> {
    const read = await readRelease(id, number)
    if (!read) throw new ServerError(`No release ${number} of ${id}.`, 404)
    return read
  }

  return { readRelease, releaseOf }
}
