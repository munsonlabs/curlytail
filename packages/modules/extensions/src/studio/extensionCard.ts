import type { Definition } from '@curlytail/core'
import { FORMATS } from '@curlytail/core/editing'
import { formatBytes } from '@curlytail/pegboard'
import type { LibraryExtension } from '../types/index'

// Past this, a library's extensions together are a weight its readers feel: about a second on a slow phone's network.
export const HEAVY_EXTENSIONS = 1024 * 1024

// What readers download with a library for them: their kept copies together, as a dev link keeps none.
export const totalOf = (list: readonly LibraryExtension[] = []) => list.reduce((sum, entry) => sum + (entry.dev === undefined ? entry.size : 0), 0)

const counted = (count: number, one: string) => `${count} ${one}${count === 1 ? '' : 's'}`

export function contentsOf(entry: LibraryExtension): string {
  if (entry.dev !== undefined) return 'Not kept: publish once it’s a zip'
  const styles = entry.styles.length ? [counted(entry.styles.length, 'stylesheet')] : []
  return [counted(entry.files, 'file'), ...styles, formatBytes(entry.size)].join(', ')
}

export function sourceOf(entry: LibraryExtension): string {
  const place = entry.dev !== undefined ? `Dev link to ${new URL(entry.dev).host}` : entry.from ? `From ${new URL(entry.from).host}` : 'Uploaded'
  return entry.addedBy ? `${place} by ${entry.addedBy}` : place
}

// A block drawn on its own, its props as they default: how a card shows what it adds.
export const blockPreview = (type: string): Definition => ({
  version: FORMATS.definition.write,
  id: `preview-${type}`,
  root: { id: 'block', type, props: {} },
})

export const zipAmong = (files: readonly File[] = []) => files.find((file) => /\.zip$/i.test(file.name) || file.type === 'application/zip')
