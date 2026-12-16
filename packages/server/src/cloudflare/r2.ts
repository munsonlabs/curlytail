import { checkedKey, keysUnder } from '../storage/keys'
import type { Storage } from '../types/index'

export interface R2Object {
  text(): Promise<string>
  arrayBuffer(): Promise<ArrayBuffer>
}

export interface R2Listing {
  objects: { key: string }[]
  truncated: boolean
  cursor?: string
}

export interface R2Bucket {
  get(key: string): Promise<R2Object | null>
  put(key: string, value: string | Uint8Array, options?: { httpMetadata?: { contentType?: string } }): Promise<unknown>
  list(options: { prefix: string; cursor?: string }): Promise<R2Listing>
  delete(keys: string[]): Promise<void>
}

// R2 deletes at most this many keys in one call.
const DELETED_AT_ONCE = 1000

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

  const put = async (key: string, value: string | Uint8Array, contentType: string) =>
    void (await bucket.put(checkedKey(key), value, { httpMetadata: { contentType } }))

  return {
    read: async (key) => (await bucket.get(checkedKey(key)))?.text(),
    async readBytes(key) {
      const object = await bucket.get(checkedKey(key))
      return object ? new Uint8Array(await object.arrayBuffer()) : undefined
    },
    write: (key, text) => put(key, text, 'application/json'),
    writeBytes: (key, bytes, type = 'application/octet-stream') => put(key, bytes, type),
    list,
    async remove(key) {
      const keys = [checkedKey(key), ...(await list(key))]
      for (let start = 0; start < keys.length; start += DELETED_AT_ONCE) await bucket.delete(keys.slice(start, start + DELETED_AT_ONCE))
    },
  }
}

export const r2Storage = (bucket: R2Bucket | undefined): Storage => (bucket ? bucketStorage(bucket) : NO_BUCKET)
