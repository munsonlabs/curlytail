import type { Client } from '../client/client'
import { idsOf, readLibraries, restoreLibraries } from './backups'
import { Mistyped } from './mistyped'

export interface Imported {
  copied: string[]
  skipped: string[]
}

// Every library of the studio `from` restored to the studio `to` as a backup of it would be, with each of its webviews:
// what each keeps while it's edited, its images and its fonts. One the new studio has already, or has in its trash, is
// left as it is. Releases aren't copied, nor what a module keeps (where its app is installed): a library is published
// again from there.
export async function importLibraries(from: Client, to: Client, { log = () => {} }: { log?: (line: string) => void } = {}): Promise<Imported> {
  const [summaries, there, trashed] = await Promise.all([from.librarySummaries(), idsOf(to.libraries()), idsOf(to.trash())])
  const skipped: string[] = []
  for (const { id } of summaries) {
    if (there.has(id)) log(`${id}: the new studio has it already, left as it is`)
    else if (trashed.has(id)) log(`${id}: in the new studio's trash, left as it is`)
    else continue
    skipped.push(id)
  }
  const copying = await readLibraries(
    from,
    summaries.filter((summary) => !skipped.includes(summary.id)),
  )
  const refused = await restoreLibraries(to, copying, { overwrite: false, log })
  if (refused.length) throw new Mistyped('The new studio made a library being copied while this ran, so nothing was copied: run it again.')
  return { copied: copying.map((library) => library.id), skipped }
}
