import { ServerError } from '@curlytail/sdk/server'
import { DRAFTED_KINDS, type DraftedKind, type Revisions, type Snapshot } from '@curlytail/sdk/api'
import { historyStore } from './history'
import type { JsonFiles } from './json'
import type { LibraryStore } from './libraries'
import { libraryFile } from './places'

const KIND_NAMES: Record<DraftedKind, string> = { drafts: 'widgets', theme: 'look', layouts: 'layouts' }

const stale = (kind: DraftedKind) =>
  new ServerError(`Someone changed this library's ${KIND_NAMES[kind]} since you opened it: reload to see their changes. Yours weren't saved.`, 409)

export function draftingStore(files: JsonFiles, libraries: LibraryStore) {
  const write: Record<DraftedKind, (id: string, value: never) => Promise<void>> = {
    drafts: libraries.writeDrafts,
    theme: libraries.writeTheme,
    layouts: libraries.writeLayouts,
  }

  const revisionsKey = (id: string) => libraryFile(id, 'revisions.json')
  const revisions = async (id: string): Promise<Revisions> => ({ drafts: 0, theme: 0, layouts: 0, ...(await files.readJson(revisionsKey(id), {})) })

  const current = async (id: string): Promise<Snapshot> => ({
    drafts: await libraries.drafts(id),
    theme: await libraries.theme(id),
    layouts: (await libraries.layouts(id)) ?? null,
  })

  const { history, snapshot, takeSnapshot, newStep } = historyStore(files, current)

  // Without a revision (a script's save, say) it's saved whatever the server has.
  async function saveKind(id: string, kind: DraftedKind, value: unknown, revision?: number): Promise<number> {
    const now = await revisions(id)
    if (revision !== undefined && revision !== now[kind]) throw stale(kind)
    await write[kind](id, value as never)
    const next = { ...now, [kind]: now[kind] + 1 }
    await files.writeJson(revisionsKey(id), next)
    await takeSnapshot(id)
    return next[kind]
  }

  // A snapshot of its own, so what it replaced, the one before it, can be gone back to.
  async function restoreHistory(id: string, snapshotId: string): Promise<Snapshot & { revisions: Revisions }> {
    const kept = await snapshot(id, snapshotId)
    const from = (await history(id)).find((each) => each.id === snapshotId)
    if (!kept || !from) throw new ServerError(`No snapshot ${snapshotId} of this library.`, 404)
    for (const kind of DRAFTED_KINDS) if (kept[kind] !== null && kept[kind] !== undefined) await write[kind](id, kept[kind] as never)
    const now = await revisions(id)
    const next = { drafts: now.drafts + 1, theme: now.theme + 1, layouts: now.layouts + 1 }
    await files.writeJson(revisionsKey(id), next)
    await takeSnapshot(id, { restoredFrom: from.at })
    return { ...(await current(id)), revisions: next }
  }

  return { revisions, saveKind, history, snapshot, restoreHistory, newHistoryStep: newStep }
}
