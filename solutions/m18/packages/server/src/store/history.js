import { libraryFile } from './places.js'

export const KEPT_SNAPSHOTS = 50

// Saves this close to the newest snapshot update it, so history is a step every few minutes, not one a key.
const BURST_MS = 5 * 60 * 1000

const isoAt = (time) => new Date(time).toISOString()

function nextEntry(index, now, restoredFrom) {
  const newest = index[0]
  if (!restoredFrom && newest && !newest.restoredFrom && now - Date.parse(newest.at) < BURST_MS) return { ...newest, updatedAt: isoAt(now) }
  // After the newest's, so two in one millisecond (a save, then a restore) never share an id.
  const id = String(Math.max(now, Number(newest?.id ?? 0) + 1))
  return { id, at: isoAt(now), ...(restoredFrom && { restoredFrom }) }
}

/** Snapshots of a library as `current(id)` answers it, newest first: `history/index.json`, and a file each. */
export function historyStore({ storage, readJson, writeJson }, current) {
  const historyKey = (id, name) => libraryFile(id, `history/${name}`)

  const history = (id) => readJson(historyKey(id, 'index.json'), [])

  const snapshotOf = async (id, entry) => (/^\d+$/.test(entry) ? readJson(historyKey(id, `${entry}.json`), undefined) : undefined)

  async function snapshot(id, restoredFrom) {
    const index = await history(id)
    const entry = nextEntry(index, Date.now(), restoredFrom)
    await writeJson(historyKey(id, `${entry.id}.json`), await current(id))
    const next = [entry, ...index.filter((each) => each.id !== entry.id)]
    for (const gone of next.slice(KEPT_SNAPSHOTS)) await storage.remove(historyKey(id, `${gone.id}.json`))
    await writeJson(historyKey(id, 'index.json'), next.slice(0, KEPT_SNAPSHOTS))
  }

  return { history, snapshotOf, snapshot }
}
