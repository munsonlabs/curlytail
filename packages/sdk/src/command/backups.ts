import type { Client } from '../client/client'
import { readKept, saveKept } from './kept'
import { type BackedUpLibrary, type BackupFiles, libraryAsFiles, whatItKeeps } from './libraryFiles'
import { addUploads, readUploads } from './uploads'

type Log = (line: string) => void

async function backUpLibrary(client: Client, { id, name, parts }: { id: string; name: string; parts: string[] }): Promise<BackedUpLibrary> {
  const webviews: BackedUpLibrary['webviews'] = {}
  for (const part of parts) webviews[part] = await readKept(client, `${id}.${part}`)
  return { id, name, kept: await readKept(client, id), webviews, uploads: await readUploads(client, id) }
}

// Every library of the studio, as a backup holds it. Releases aren't in it, nor what a module keeps.
export async function readLibraries(client: Client): Promise<BackedUpLibrary[]> {
  const libraries: BackedUpLibrary[] = []
  for (const summary of await client.librarySummaries()) libraries.push(await backUpLibrary(client, summary))
  return libraries
}

// The same as files, saying what each keeps.
export async function backUpLibraries(client: Client, log: Log): Promise<BackupFiles> {
  const files: BackupFiles = {}
  for (const library of await readLibraries(client)) {
    Object.assign(files, libraryAsFiles(library))
    log(`${library.id}: ${whatItKeeps(library)}`)
  }
  return files
}

async function restoreLibrary(client: Client, { id, kept, webviews, uploads }: BackedUpLibrary): Promise<void> {
  await saveKept(client, id, kept)
  await addUploads(client, id, uploads)
  for (const [part, partKept] of Object.entries(webviews)) await saveKept(client, `${id}.${part}`, partKept)
}

const replacing = (library: BackedUpLibrary) =>
  `${library.id}: the studio has it already. Its parts the backup holds are replaced (${whatItKeeps(library)}); images and fonts are added beside its own`

// Each library written to the studio, one it hasn't got made first. One it has is refused, every one before anything's
// written, unless `overwrite`. Answers what was refused.
export async function restoreLibraries(
  client: Client,
  libraries: BackedUpLibrary[],
  { overwrite, log }: { overwrite: boolean; log: Log },
): Promise<string[]> {
  const there = new Set((await client.libraries()).map((library) => library.id))
  const existing = libraries.filter((library) => there.has(library.id))
  if (existing.length && !overwrite)
    return existing.map((library) => `${library.id}: the studio has it already, so nothing was restored. Give --overwrite to replace it.`)
  for (const library of libraries) {
    if (there.has(library.id)) log(replacing(library))
    else await client.createLibrary(library.id, library.name)
    await restoreLibrary(client, library)
    log(`${library.id}: ${whatItKeeps(library)}`)
  }
  return []
}
