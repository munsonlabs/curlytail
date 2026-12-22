import type { Client } from '../client/client'
import type { LibrarySharing, LibrarySummary } from '../types/index'
import { readKept, saveKept } from './kept'
import { type BackedUpLibrary, type BackupFiles, libraryAsFiles, whatItKeeps } from './libraryFiles'
import { addUploads, readUploads } from './uploads'

type Log = (line: string) => void

async function backUpLibrary(client: Client, { id, name, parts }: LibrarySummary): Promise<BackedUpLibrary> {
  const webviews: BackedUpLibrary['webviews'] = {}
  for (const part of parts) webviews[part] = await readKept(client, `${id}.${part}`)
  return { id, name, sharing: await client.sharing(id), kept: await readKept(client, id), webviews, uploads: await readUploads(client, id) }
}

// Each library summed up, as a backup holds it. Releases aren't in it, nor what a module keeps.
export async function readLibraries(client: Client, summaries: LibrarySummary[]): Promise<BackedUpLibrary[]> {
  const libraries: BackedUpLibrary[] = []
  for (const summary of summaries) libraries.push(await backUpLibrary(client, summary))
  return libraries
}

// Every library the client is shared, as files, saying what each keeps.
export async function backUpLibraries(client: Client, log: Log): Promise<BackupFiles> {
  const files: BackupFiles = {}
  for (const library of await readLibraries(client, await client.librarySummaries())) {
    Object.assign(files, libraryAsFiles(library))
    log(`${library.id}: ${whatItKeeps(library)}`)
  }
  return files
}

const isShared = ({ everyone, shares }: LibrarySharing) => !!everyone || shares.length > 0

// Its sharing last, as it may no longer be shared with the client writing it. One never shared, from a studio without
// roles, keeps the share it was made with.
async function restoreLibrary(client: Client, { id, sharing, kept, webviews, uploads }: BackedUpLibrary): Promise<void> {
  await saveKept(client, id, kept)
  await addUploads(client, id, uploads)
  for (const [part, partKept] of Object.entries(webviews)) await saveKept(client, `${id}.${part}`, partKept)
  if (isShared(sharing)) await client.saveSharing(id, sharing)
}

const replacing = (library: BackedUpLibrary) =>
  `${library.id}: the studio has it already. Its parts the backup holds are replaced (${whatItKeeps(library)}); images and fonts are added beside its own`

export const idsOf = async (listed: Promise<{ id: string }[]>) => new Set((await listed).map((library) => library.id))

const inTrash = (library: BackedUpLibrary) =>
  `${library.id}: the studio has it in its trash, so nothing was restored. Bring it back first, then give --overwrite.`
const hasAlready = (library: BackedUpLibrary) => `${library.id}: the studio has it already, so nothing was restored. Give --overwrite to replace it.`

// Each library written to the studio, one it hasn't got made first. One in its trash is refused, as the server refuses
// its id, and one it has already unless `overwrite`: every one before anything's written. Answers what was refused.
export async function restoreLibraries(
  client: Client,
  libraries: BackedUpLibrary[],
  { overwrite, log }: { overwrite: boolean; log: Log },
): Promise<string[]> {
  const [there, trashed] = await Promise.all([idsOf(client.libraries()), idsOf(client.trash())])
  const refused = [
    ...libraries.filter((library) => trashed.has(library.id)).map(inTrash),
    ...(overwrite ? [] : libraries.filter((library) => there.has(library.id)).map(hasAlready)),
  ]
  if (refused.length) return refused
  for (const library of libraries) {
    if (there.has(library.id)) log(replacing(library))
    else await client.createLibrary(library.id, library.name)
    await restoreLibrary(client, library)
    log(`${library.id}: ${whatItKeeps(library)}`)
  }
  return []
}
