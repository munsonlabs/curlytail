import { randomUUID } from 'node:crypto'
import { link, mkdir, readFile, rename, rm, stat, utimes, writeFile } from 'node:fs/promises'
import { hostname } from 'node:os'
import { dirname } from 'node:path'
import { LEASE_MS, RENEW_MS, waitForTurn } from '../storage/lease'

const unlessMissing = (error: NodeJS.ErrnoException) => (error.code === 'ENOENT' ? undefined : Promise.reject(error))

async function made(path: string, holder: string): Promise<boolean> {
  await mkdir(dirname(path), { recursive: true })
  try {
    await writeFile(path, holder, { flag: 'wx' })
    return true
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'EEXIST') return false
    throw error
  }
}

// Judged by when it was last renewed, not by what it says: a holder that crashed while writing leaves it empty.
async function isStale(path: string): Promise<boolean> {
  const found = await stat(path).catch(unlessMissing)
  return found !== undefined && found.mtimeMs + LEASE_MS <= Date.now()
}

// Moved aside before it's removed, so of two taking over at once only one removes the stale lock. The other finds it
// gone, or has moved the new holder's lock, which it puts back.
async function takeOver(path: string, aside: string) {
  const moved = await rename(path, aside).then(() => true, unlessMissing)
  if (!moved) return
  if (!(await isStale(aside))) await link(aside, path).catch(() => undefined)
  await rm(aside, { force: true })
}

function holding(path: string, holder: string): () => Promise<void> {
  const renewing = setInterval(() => {
    const now = new Date()
    utimes(path, now, now).catch(() => undefined)
  }, RENEW_MS)
  // Let go only while it's still this holder's: one taken over since is another's now.
  return async () => {
    clearInterval(renewing)
    if ((await readFile(path, 'utf8').catch(unlessMissing)) === holder) await rm(path, { force: true })
  }
}

/** A lock across every process sharing a folder: a file at `path`, made only where there's none. `aside` is where a
 * stale one is moved before it's removed, a name the folder's listing skips. */
export function fileLock(path: string, aside: string): Promise<() => Promise<void>> {
  const holder = JSON.stringify({ id: randomUUID(), host: hostname(), pid: process.pid, since: new Date().toISOString() })
  return waitForTurn(async () => {
    if (await made(path, holder)) return holding(path, holder)
    if (await isStale(path)) await takeOver(path, aside)
    return undefined
  })
}
