import type { Storage } from '../types/index'

/** The few R2 bucket methods the storage uses. */
export interface R2Bucket {
  head(key: string): Promise<unknown>
  get(key: string): Promise<{ body: BodyInit } | null>
  put(key: string, value: string, options?: { httpMetadata?: { contentType?: string } }): Promise<unknown>
}

/** `folder` is a preview's, under `studios/`. */
export function r2Storage(bucket: R2Bucket | undefined, folder?: string): Storage {
  const inFolder = (key: string) => (folder ? `studios/${folder}/${key}` : key)
  const noBucket = () => Promise.reject(new Error("[curlytail] The studio has no R2 bucket bound as LIBRARIES (in the Pages project's settings)."))
  return {
    async answers() {
      if (!bucket) return false
      return bucket
        .head(inFolder('published/'))
        .then(() => true)
        .catch(() => false)
    },
    read: async (key) => (bucket ? ((await bucket.get(inFolder(key)))?.body ?? null) : noBucket()),
    write: async (key, json) => {
      if (!bucket) return noBucket()
      await bucket.put(inFolder(key), json, { httpMetadata: { contentType: 'application/json' } })
    },
  }
}
