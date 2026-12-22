import type { Client } from '../client/client'
import { readLibraries, restoreLibraries } from './backups'

export interface Imported {
  copied: string[]
  skipped: string[]
}

// Every library of the studio `from` restored to the studio `to` as a backup of it would be, with each of its webviews:
// what each keeps while it's edited, its images and its fonts. One the new studio has already is left as it is.
// Releases aren't copied, nor what a module keeps (where its app is installed): a library is published again from there.
export async function importLibraries(from: Client, to: Client, { log = () => {} }: { log?: (line: string) => void } = {}): Promise<Imported> {
  const [libraries, there] = await Promise.all([readLibraries(from), to.libraries()])
  const has = new Set(there.map((library) => library.id))
  const skipped = libraries.filter((library) => has.has(library.id)).map((library) => library.id)
  for (const id of skipped) log(`${id}: the new studio has it already, left as it is`)
  const copying = libraries.filter((library) => !has.has(library.id))
  await restoreLibraries(to, copying, { overwrite: false, log })
  return { copied: copying.map((library) => library.id), skipped }
}
