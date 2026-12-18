import { PATHS, fill } from '../api/api'
import type { Client } from '../client/client'
import { bytesAsBase64 } from '../client/upload'

// What a library (or one of its webviews, `news.player`) keeps while it's edited, by the client's names: `drafts(id)`
// reads it, `saveDrafts(id, value)` saves it.
const KEPT = ['drafts', 'layouts', 'theme', 'icons', 'samples'] as const

type Kept = (typeof KEPT)[number]

const saverOf = (name: Kept) => `save${name[0]!.toUpperCase()}${name.slice(1)}` as `save${Capitalize<Kept>}`

// A part never given anything: nothing, or an empty list or object.
const isEmpty = (value: unknown) =>
  value == null || (Array.isArray(value) && !value.length) || (typeof value === 'object' && !Object.keys(value).length)

async function copyKept(from: Client, to: Client, id: string): Promise<string[]> {
  const copied: string[] = []
  for (const name of KEPT) {
    const value = await from[name](id)
    if (isEmpty(value)) continue
    await (to[saverOf(name)] as (id: string, value: unknown) => Promise<unknown>)(id, value)
    copied.push(name === 'theme' ? 'look' : name)
  }
  return copied
}

const fileName = (file: string) => file.replace(/\.[a-z0-9]{7}(\.[a-z0-9]+)$/, '$1')

// Uploaded again from what's published: the same bytes are the same file, so a widget's address of one still finds it.
async function copyFiles(from: Client, to: Client, id: string): Promise<string[]> {
  const read = (path: string) => from.requests.bytes('GET', path).then(bytesAsBase64)
  const images = await from.images(id)
  for (const image of [...images].reverse())
    await to.addImage(id, { name: `${image.name}${/\.[a-z0-9]+$/.exec(image.file)![0]}`, data: await read(image.url) })
  const { url, faces = [] } = await from.fonts(id)
  for (const { file, family, weight, style } of faces)
    await to.addFont(id, { name: fileName(file), family, weight, style, data: await read(fill(PATHS.publishedFont, { library: id, file })) })
  if (url) await to.saveFonts(id, { url })
  return [...(images.length ? ['images'] : []), ...(faces.length || url ? ['fonts'] : [])]
}

export interface Imported {
  copied: string[]
  skipped: string[]
}

// Every library of the studio `from` copied to the studio `to`, with each of its webviews: what each keeps while it's
// edited, its images and its fonts. One the new studio has already is left as it is. Releases aren't copied, nor what
// a module keeps (where its app is installed): a library is published again from the new studio.
export async function importLibraries(from: Client, to: Client, { log = () => {} }: { log?: (line: string) => void } = {}): Promise<Imported> {
  const [libraries, there] = await Promise.all([from.librarySummaries(), to.libraries()])
  const has = new Set(there.map((library) => library.id))
  const imported: Imported = { copied: [], skipped: [] }
  for (const library of libraries) {
    if (has.has(library.id)) {
      imported.skipped.push(library.id)
      log(`${library.id}: the new studio has it already, left as it is`)
      continue
    }
    await to.createLibrary(library.id, library.name)
    const own = [...(await copyKept(from, to, library.id)), ...(await copyFiles(from, to, library.id))]
    const webviews: string[] = []
    for (const part of library.parts) if ((await copyKept(from, to, `${library.id}.${part}`)).length) webviews.push(part)
    imported.copied.push(library.id)
    log(`${library.id}: ${own.join(', ') || 'nothing kept'}${webviews.length ? `, and its ${webviews.join(', ')}` : ''}`)
  }
  return imported
}
