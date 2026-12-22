import { isRecord } from '@curlytail/core/definitions'
import type { Face } from '../api/fonts'
import { KEPT, type KeptValues, keptName } from './kept'
import type { Uploads } from './uploads'

// A backup's files by their path in its folder (`news/drafts.json`), each as its bytes.
export type BackupFiles = Record<string, Uint8Array>

// One library as a backup holds it: what it and each of its webviews keep while they're edited, and its uploads.
export interface BackedUpLibrary {
  id: string
  name: string
  kept: KeptValues
  webviews: Record<string, KeptValues>
  uploads: Uploads
}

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

// A library as files: `news/library.json` names it and its webviews, beside a file for each part it keeps.
export function libraryAsFiles(library: BackedUpLibrary): BackupFiles {
  const { id, name, kept, webviews, uploads } = library
  const files: BackupFiles = { [`${id}/library.json`]: asJson({ id, name, webviews: Object.keys(webviews) }) }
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

  function uploadsAt(id: string): Uploads {
    const listed = jsonAt(`${id}/images.json`)
    const images = Array.isArray(listed) ? (listed as { name: string; file: string }[]) : []
    const fonts = jsonAt(`${id}/fonts.json`)
    const faces = isRecord(fonts) && Array.isArray(fonts.faces) ? (fonts.faces as Face[]) : []
    const url = isRecord(fonts) && typeof fonts.url === 'string' ? fonts.url : undefined
    return {
      images: images.map(({ name, file }) => ({ name, file, bytes: bytesAt(`${id}/images/${file}`) })),
      fonts: { ...(url && { url }), faces: faces.map((face) => ({ ...face, bytes: bytesAt(`${id}/fonts/${face.file}`) })) },
    }
  }

  function libraryAt(path: string): BackedUpLibrary | undefined {
    const named = jsonAt(path)
    if (!isRecord(named) || typeof named.id !== 'string' || `${named.id}/library.json` !== path) {
      problems.push(`${path} doesn't name its library.`)
      return undefined
    }
    const { id } = named
    const parts = Array.isArray(named.webviews) ? (named.webviews as string[]) : []
    const webviews = Object.fromEntries(parts.map((part) => [part, keptAt(webviewFolder(id, part))]))
    return { id, name: typeof named.name === 'string' ? named.name : id, kept: keptAt(id), webviews, uploads: uploadsAt(id) }
  }

  const libraryPaths = Object.keys(files).filter((path) => /^[^/]+\/library\.json$/.test(path))
  const libraries = libraryPaths.map(libraryAt).filter((library) => library !== undefined)
  return { libraries, problems }
}
