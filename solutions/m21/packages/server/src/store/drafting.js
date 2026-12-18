import { ServerError } from '@curlytail/sdk/server'
import { historyStore } from './history.js'
import { libraryFile } from './places.js'

/** What a library edits as drafts, each with a revision of its own. */
export const KINDS = ['drafts', 'theme', 'layouts']

const KIND_NAMES = { drafts: 'widgets', theme: 'look', layouts: 'layouts' }

const stale = (kind) =>
  new ServerError(`Someone changed this library's ${KIND_NAMES[kind]} since you opened it: reload to see their changes. Yours weren't saved.`, 409)

/** A revision for each kind, a save from an older one refused, a snapshot with every save, and one restored. */
export function draftingStore(files, library) {
  const write = { drafts: library.saveDrafts, theme: library.saveTheme, layouts: library.saveLayouts }

  const revisionsKey = (id) => libraryFile(id, 'revisions.json')
  const revisions = async (id) => ({ drafts: 0, theme: 0, layouts: 0, ...(await files.readJson(revisionsKey(id), {})) })

  const current = async (id) => ({ drafts: await library.drafts(id), theme: await library.theme(id), layouts: (await library.layouts(id)) ?? null })

  const { history, snapshotOf, snapshot } = historyStore(files, current)

  // Without a revision (a script's save, say) it's saved whatever the server has.
  async function saveKind(id, kind, value, revision) {
    const now = await revisions(id)
    if (revision !== undefined && revision !== now[kind]) throw stale(kind)
    await write[kind](id, value)
    const next = { ...now, [kind]: now[kind] + 1 }
    await files.writeJson(revisionsKey(id), next)
    await snapshot(id)
    return next[kind]
  }

  // A snapshot of its own, so what it replaced, the one before it, can be gone back to.
  async function restoreHistory(id, entry) {
    const kept = await snapshotOf(id, entry)
    if (!kept) throw new ServerError(`No snapshot ${entry} of this library.`, 404)
    const from = (await history(id)).find((each) => each.id === entry)
    for (const kind of KINDS) if (kept[kind] !== null && kept[kind] !== undefined) await write[kind](id, kept[kind])
    const now = await revisions(id)
    const next = { drafts: now.drafts + 1, theme: now.theme + 1, layouts: now.layouts + 1 }
    await files.writeJson(revisionsKey(id), next)
    await snapshot(id, from?.at ?? entry)
    return { ...(await current(id)), revisions: next }
  }

  return { revisions, saveKind, history, historyEntry: snapshotOf, restoreHistory }
}
