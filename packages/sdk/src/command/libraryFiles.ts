import { isRecord } from '@curlytail/core/definitions'
import type { Face } from '../api/fonts'
import { partOf } from '../api/parts'
import type { LibrarySharing } from '../types/index'
import { KEPT, type KeptValues, keptName } from './kept'
import { type Uploads, isUploadedFile } from './uploads'

// A backup's files by their path in its folder (`news/drafts.json`), each as its bytes.
export type BackupFiles = Record<string, Uint8Array>

// One library as a backup holds it: who it's shared with, what it and each of its webviews keep while they're edited,
// and its uploads.
export interface BackedUpLibrary {
  id: string
  name: string
  sharing: LibrarySharing
  kept: KeptValues
  webviews: Record<string, KeptValues>
  uploads: Uploads
}

const isImage = (entry: unknown): entry is { name: string; file: string } =>
  isRecord(entry) && typeof entry.name === 'string' && isUploadedFile(entry.file)

const isFace = (entry: unknown): entry is Face =>
  isRecord(entry) && isUploadedFile(entry.file) && [entry.family, entry.weight, entry.style].every((field) => typeof field === 'string')

const asJson = (value: unknown) => new TextEncoder().encode(`${JSON.stringify(value, null, 2)}\n`)

const webviewFolder = (id: string, part: string) => `${id}/webviews/${part}`

// What it keeps, in words: `drafts, look, images, and its player`.
export function whatItKeeps({ kept, webviews, uploads }: BackedUpLibrary): string {
  const own = [
    ...KEPT.filter((name) => kept[name] !== undefined).map(keptName),
    ...(uploads.images.length ? ['images'] : []),
    ...(uploads.fonts.faces.length || uploads.fonts.url ? ['fonts'] : []),
  ]
  const parts = Object.keys(webviews)
  return `${own.join(', ') || 'nothing kept'}${parts.length ? `, and its ${parts.join(', ')}` : ''}`
}

const keptFiles = (folder: string, kept: KeptValues): BackupFiles =>
  Object.fromEntries(Object.entries(kept).map(([name, value]) => [`${folder}/${name}.json`, asJson(value)]))

function uploadFiles(id: string, { images, fonts }: Uploads): BackupFiles {
  return {
    [`${id}/images.json`]: asJson(images.map(({ name, file }) => ({ name, file }))),
    ...Object.fromEntries(images.map((image) => [`${id}/images/${image.file}`, image.bytes])),
    [`${id}/fonts.json`]: asJson({ ...fonts, faces: fonts.faces.map(({ bytes: _, ...face }) => face) }),
    ...Object.fromEntries(fonts.faces.map((face) => [`${id}/fonts/${face.file}`, face.bytes])),
  }
}

// A library as files: `news/library.json` names it and its webviews, beside its access.json and a file for each part
// it keeps.
export function libraryAsFiles(library: BackedUpLibrary): BackupFiles {
  const { id, name, sharing, kept, webviews, uploads } = library
  const files: BackupFiles = {
    [`${id}/library.json`]: asJson({ id, name, webviews: Object.keys(webviews) }),
    [`${id}/access.json`]: asJson(sharing),
  }
  Object.assign(files, keptFiles(id, kept), uploadFiles(id, uploads))
  for (const [part, partKept] of Object.entries(webviews)) Object.assign(files, keptFiles(webviewFolder(id, part), partKept))
  return files
}

// Each library in a backup's files, or what's wrong with them: a file that isn't JSON, or one named that isn't there.
export function librariesIn(files: BackupFiles): { libraries: BackedUpLibrary[]; problems: string[] } {
  const problems: string[] = []

  function jsonAt(path: string): unknown {
    if (!files[path]) return undefined
    try {
      return JSON.parse(new TextDecoder().decode(files[path]))
    } catch {
      problems.push(`${path} isn't JSON.`)
    }
  }

  function bytesAt(path: string): Uint8Array {
    if (!files[path]) problems.push(`${path} is named in the backup, but isn't in it.`)
    return files[path] ?? new Uint8Array()
  }

  function keptAt(folder: string): KeptValues {
    const kept: KeptValues = {}
    for (const name of KEPT) if (files[`${folder}/${name}.json`]) kept[name] = jsonAt(`${folder}/${name}.json`)
    return kept
  }

  function sharingAt(id: string): LibrarySharing {
    const sharing = jsonAt(`${id}/access.json`)
    if (isRecord(sharing) && Array.isArray(sharing.shares)) return sharing as unknown as LibrarySharing
    problems.push(`${id}/access.json doesn't say who the library is shared with.`)
    return { shares: [] }
  }

  function listedAt<Entry>(path: string, listed: unknown, fits: (entry: unknown) => entry is Entry): Entry[] {
    const entries: unknown[] = Array.isArray(listed) ? listed : []
    if (!entries.every(fits)) problems.push(`${path} lists an upload without its file, ending as its type does, or its names.`)
    return entries.filter(fits)
  }

  function uploadsAt(id: string): Uploads {
    const images = listedAt(`${id}/images.json`, jsonAt(`${id}/images.json`), isImage)
    const fonts = jsonAt(`${id}/fonts.json`)
    const faces = listedAt(`${id}/fonts.json`, isRecord(fonts) && fonts.faces, isFace)
    const url = isRecord(fonts) && typeof fonts.url === 'string' ? fonts.url : undefined
    return {
      images: images.map(({ name, file }) => ({ name, file, bytes: bytesAt(`${id}/images/${file}`) })),
      fonts: { ...(url && { url }), faces: faces.map((face) => ({ ...face, bytes: bytesAt(`${id}/fonts/${face.file}`) })) },
    }
  }

  function webviewsAt(id: string, named: unknown): string[] {
    const parts: unknown[] = Array.isArray(named) ? named : []
    const isPart = (part: unknown): part is string => typeof part === 'string' && !!partOf(`${id}.${part}`)
    if (!parts.every(isPart)) problems.push(`${id}/library.json names a webview by something that isn't a webview's name.`)
    return parts.filter(isPart)
  }

  function libraryAt(path: string): BackedUpLibrary | undefined {
    const named = jsonAt(path)
    if (!isRecord(named) || typeof named.id !== 'string' || `${named.id}/library.json` !== path) {
      problems.push(`${path} doesn't name its library.`)
      return undefined
    }
    const { id } = named
    const parts = webviewsAt(id, named.webviews)
    const webviews = Object.fromEntries(parts.map((part) => [part, keptAt(webviewFolder(id, part))]))
    const name = typeof named.name === 'string' ? named.name : id
    return { id, name, sharing: sharingAt(id), kept: keptAt(id), webviews, uploads: uploadsAt(id) }
  }

  const libraryPaths = Object.keys(files).filter((path) => /^[^/]+\/library\.json$/.test(path))
  const libraries = libraryPaths.map(libraryAt).filter((library) => library !== undefined)
  return { libraries, problems }
}
