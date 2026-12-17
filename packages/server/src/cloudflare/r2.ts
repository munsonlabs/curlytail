import { checkedKey, keysUnder } from '../storage/keys'
import type { Storage } from '../types/index'

export interface R2Object {
  etag: string
  text(): Promise<string>
  arrayBuffer(): Promise<ArrayBuffer>
}

export interface R2Listing {
  objects: { key: string }[]
  truncated: boolean
  cursor?: string
}

export interface R2PutOptions {
  httpMetadata?: { contentType?: string }
  onlyIf?: { etagMatches?: string; etagDoesNotMatch?: string }
}

export interface R2Bucket {
  get(key: string): Promise<R2Object | null>
  // Nothing when `onlyIf` doesn't hold: the object isn't the one read any more.
  put(key: string, value: string | Uint8Array, options?: R2PutOptions): Promise<{ etag: string } | null>
  list(options: { prefix: string; cursor?: string }): Promise<R2Listing>
  delete(keys: string[]): Promise<void>
}

// R2 deletes at most this many keys in one call.
const DELETED_AT_ONCE = 1000

// A lease older than this is one whose Worker is gone without letting go, and another may take it.
export const LEASE_MS = 60_000

const WAIT_MS = 60_000

const RETRY_MS = 100

const FREE = JSON.stringify({ until: 0 })

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function leaseEnd(object: R2Object): Promise<number> {
  try {
    return Number(JSON.parse(await object.text()).until) || 0
  } catch {
    return 0
  }
}

const unbound = () => Promise.reject(new Error("[curlytail] The studio has no R2 bucket bound as LIBRARIES (in the Pages project's settings)."))

const NO_BUCKET: Storage = { read: unbound, readBytes: unbound, write: unbound, writeBytes: unbound, list: unbound, remove: unbound }

function bucketStorage(bucket: R2Bucket): Storage {
  async function list(folder: string): Promise<string[]> {
    const keys: string[] = []
    let cursor: string | undefined
    do {
      const page = await bucket.list({ prefix: keysUnder(folder), cursor })
      keys.push(...page.objects.map((object) => object.key))
      cursor = page.truncated ? page.cursor : undefined
    } while (cursor)
    return keys
  }

  const put = async (key: string, value: string | Uint8Array, contentType: string) => {
    await bucket.put(checkedKey(key), value, { httpMetadata: { contentType } })
  }

  async function lockObject(key: string): Promise<R2Object | null> {
    const found = await bucket.get(key)
    if (found) return found
    // Made only where there's none (`*`): made at once by two, the second would free the first's lease.
    await bucket.put(key, FREE, { httpMetadata: { contentType: 'application/json' }, onlyIf: { etagDoesNotMatch: '*' } })
    return bucket.get(key)
  }

  // Taken only by a write on the very object read (`etagMatches`), so of two Workers at once, one gets it.
  async function lock(key: string): Promise<() => Promise<void>> {
    const lockKey = checkedKey(key)
    const giveUp = Date.now() + WAIT_MS
    for (;;) {
      const held = await lockObject(lockKey)
      if (held && (await leaseEnd(held)) <= Date.now()) {
        const lease = JSON.stringify({ until: Date.now() + LEASE_MS })
        const taken = await bucket.put(lockKey, lease, { httpMetadata: { contentType: 'application/json' }, onlyIf: { etagMatches: held.etag } })
        // Let go only while it's still this lease: one taken over since is another's now.
        if (taken)
          return async () => {
            await bucket.put(lockKey, FREE, { onlyIf: { etagMatches: taken.etag } })
          }
      }
      if (Date.now() > giveUp) throw new Error('Another change has held the studio for a minute: try again.')
      await pause(RETRY_MS + Math.random() * RETRY_MS)
    }
  }

  return {
    read: async (key) => (await bucket.get(checkedKey(key)))?.text(),
    async readBytes(key) {
      const object = await bucket.get(checkedKey(key))
      return object ? new Uint8Array(await object.arrayBuffer()) : undefined
    },
    write: (key, text) => put(key, text, 'application/json'),
    writeBytes: (key, bytes, type = 'application/octet-stream') => put(key, bytes, type),
    list,
    lock,
    async remove(key) {
      const keys = [checkedKey(key), ...(await list(key))]
      for (let start = 0; start < keys.length; start += DELETED_AT_ONCE) await bucket.delete(keys.slice(start, start + DELETED_AT_ONCE))
    },
  }
}

export const r2Storage = (bucket: R2Bucket | undefined): Storage => (bucket ? bucketStorage(bucket) : NO_BUCKET)
