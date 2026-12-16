import type { HistoryEntry, Snapshot } from '../types/index'
import type { JsonFiles } from './json'
import { libraryFile } from './places'

export const KEPT_SNAPSHOTS = 50

// Saves this close to the newest snapshot update it, so history is a step every few minutes, not one a key.
const BURST_MS = 5 * 60 * 1000

const SNAPSHOT_ID = /^\d+$/

const isoAt = (time: number) => new Date(time).toISOString()

function nextEntry(index: HistoryEntry[], now: number, restoredFrom?: string): HistoryEntry {
  const newest = index[0]
  if (!restoredFrom && newest && !newest.restoredFrom && now - Date.parse(newest.at) < BURST_MS) return { ...newest, updatedAt: isoAt(now) }
  // After the newest's, so two in one millisecond (a save, then a restore) don't share an id.
  const id = String(Math.max(now, Number(newest?.id ?? 0) + 1))
  return { id, at: isoAt(now), ...(restoredFrom && { restoredFrom }) }
}

export function historyStore({ storage, readJson, writeJson }: JsonFiles, current: (id: string) => Promise<Snapshot>) {
  const historyKey = (id: string, name: string) => libraryFile(id, `history/${name}`)

  const history = (id: string) => readJson<HistoryEntry[]>(historyKey(id, 'index.json'), [])

  const snapshotOf = async (id: string, entry: string) =>
    SNAPSHOT_ID.test(entry) ? readJson<Snapshot | undefined>(historyKey(id, `${entry}.json`), undefined) : undefined

  async function snapshot(id: string, restoredFrom?: string) {
    const index = await history(id)
    const entry = nextEntry(index, Date.now(), restoredFrom)
    await writeJson(historyKey(id, `${entry.id}.json`), await current(id))
    const next = [entry, ...index.filter((each) => each.id !== entry.id)]
    for (const gone of next.slice(KEPT_SNAPSHOTS)) await storage.remove(historyKey(id, `${gone.id}.json`))
    await writeJson(historyKey(id, 'index.json'), next.slice(0, KEPT_SNAPSHOTS))
  }

  return { history, snapshotOf, snapshot }
}
