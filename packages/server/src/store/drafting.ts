import { ServerError } from '@curlytail/sdk/server'
import type { Kind, Revisions, Snapshot } from '../types/index'
import { historyStore } from './history'
import type { JsonFiles } from './json'
import type { LibraryStore } from './libraries'
import { libraryFile } from './places'

export const KINDS: Kind[] = ['drafts', 'theme', 'layouts']

const KIND_NAMES: Record<Kind, string> = { drafts: 'widgets', theme: 'look', layouts: 'layouts' }

const stale = (kind: Kind) =>
  new ServerError(`Someone changed this library's ${KIND_NAMES[kind]} since you opened it: reload to see their changes. Yours weren't saved.`, 409)

export function draftingStore(files: JsonFiles, library: LibraryStore) {
  const write: Record<Kind, (id: string, value: never) => Promise<void>> = {
    drafts: library.writeDrafts,
    theme: library.writeTheme,
    layouts: library.writeLayouts,
  }

  const revisionsKey = (id: string) => libraryFile(id, 'revisions.json')
  const revisions = async (id: string): Promise<Revisions> => ({ drafts: 0, theme: 0, layouts: 0, ...(await files.readJson(revisionsKey(id), {})) })

  const current = async (id: string): Promise<Snapshot> => ({
    drafts: await library.drafts(id),
    theme: await library.theme(id),
    layouts: (await library.layouts(id)) ?? null,
  })

  const { history, snapshotOf, snapshot } = historyStore(files, current)

  // Without a revision (a script's save, say) it's saved whatever the server has.
  async function saveKind(id: string, kind: Kind, value: unknown, revision?: number): Promise<number> {
    const now = await revisions(id)
    if (revision !== undefined && revision !== now[kind]) throw stale(kind)
    await write[kind](id, value as never)
    const next = { ...now, [kind]: now[kind] + 1 }
    await files.writeJson(revisionsKey(id), next)
    await snapshot(id)
    return next[kind]
  }

  // A snapshot of its own, so what it replaced, the one before it, can be gone back to.
  async function restoreHistory(id: string, entry: string): Promise<Snapshot & { revisions: Revisions }> {
    const kept = await snapshotOf(id, entry)
    if (!kept) throw new ServerError(`No snapshot ${entry} of this library.`, 404)
    const from = (await history(id)).find((each) => each.id === entry)
    for (const kind of KINDS) if (kept[kind] !== null && kept[kind] !== undefined) await write[kind](id, kept[kind] as never)
    const now = await revisions(id)
    const next = { drafts: now.drafts + 1, theme: now.theme + 1, layouts: now.layouts + 1 }
    await files.writeJson(revisionsKey(id), next)
    await snapshot(id, from?.at ?? entry)
    return { ...(await current(id)), revisions: next }
  }

  return { revisions, saveKind, history, historyEntry: snapshotOf, restoreHistory }
}
