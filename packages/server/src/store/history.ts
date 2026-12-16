import type { HistoryEntry, Snapshot } from '@curlytail/sdk/api'
import type { JsonFiles } from './json'
import { libraryFile } from './places'

const KEPT_SNAPSHOTS = 50

// Saves this close to the newest snapshot update it, so history is a step every few minutes, not one a key.
const BURST_MS = 5 * 60 * 1000

const SNAPSHOT_ID = /^\d+$/

const isoAt = (time: number) => new Date(time).toISOString()

interface Taken {
  // When the snapshot is of a restore: the time of the one restored.
  restoredFrom?: string
  // A step of its own, even within a few minutes of the newest.
  newStep?: boolean
}

function nextEntry(index: HistoryEntry[], now: number, { restoredFrom, newStep = false }: Taken): HistoryEntry {
  const newest = index[0]
  if (!newStep && !restoredFrom && newest && !newest.restoredFrom && now - Date.parse(newest.at) < BURST_MS)
    return { ...newest, updatedAt: isoAt(now) }
  // After the newest's, so two in one millisecond (a save, then a restore) don't share an id.
  const id = String(Math.max(now, Number(newest?.id ?? 0) + 1))
  return { id, at: isoAt(now), ...(restoredFrom && { restoredFrom }) }
}

export function historyStore({ storage, readJson, writeJson }: JsonFiles, current: (id: string) => Promise<Snapshot>) {
  const historyKey = (id: string, name: string) => libraryFile(id, `history/${name}`)

  const history = (id: string) => readJson<HistoryEntry[]>(historyKey(id, 'index.json'), [])

  const snapshot = async (id: string, snapshotId: string) =>
    SNAPSHOT_ID.test(snapshotId) ? readJson<Snapshot | undefined>(historyKey(id, `${snapshotId}.json`), undefined) : undefined

  async function takeSnapshot(id: string, taken: Taken = {}) {
    const index = await history(id)
    const entry = nextEntry(index, Date.now(), taken)
    await writeJson(historyKey(id, `${entry.id}.json`), await current(id))
    const next = [entry, ...index.filter((each) => each.id !== entry.id)]
    for (const gone of next.slice(KEPT_SNAPSHOTS)) await storage.remove(historyKey(id, `${gone.id}.json`))
    await writeJson(historyKey(id, 'index.json'), next.slice(0, KEPT_SNAPSHOTS))
  }

  // Before a restore that saves as an edit does: the snapshot of what it replaces is left as it is, and the restore's
  // saves fill a step of their own.
  async function newStep(id: string) {
    if ((await history(id)).length === 0) await takeSnapshot(id)
    await takeSnapshot(id, { newStep: true })
  }

  return { history, snapshot, takeSnapshot, newStep }
}
