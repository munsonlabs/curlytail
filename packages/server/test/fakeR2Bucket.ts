import type { R2Bucket } from '../src/cloudflare/index'

// R2 as a Worker binds it, in memory, a write `onlyIf` the object is still the one read too.
export function fakeR2Bucket({ pageSize = 1000 } = {}) {
  const objects = new Map<string, { body: Uint8Array; type?: string; etag: string }>()
  let written = 0
  return {
    objects,
    async put(key, value, options) {
      const { etagMatches, etagDoesNotMatch } = options?.onlyIf ?? {}
      if (etagMatches !== undefined && objects.get(key)?.etag !== etagMatches) return null
      if (etagDoesNotMatch === '*' && objects.has(key)) return null
      const body = typeof value === 'string' ? new TextEncoder().encode(value) : value
      const etag = `e${++written}`
      objects.set(key, { body, type: options?.httpMetadata?.contentType, etag })
      return { etag }
    },
    async get(key) {
      const object = objects.get(key)
      if (!object) return null
      return { etag: object.etag, text: async () => new TextDecoder().decode(object.body), arrayBuffer: async () => object.body.slice().buffer }
    },
    async list({ prefix, cursor = '0' }) {
      const keys = [...objects.keys()].filter((key) => key.startsWith(prefix)).sort()
      const start = Number(cursor)
      const truncated = start + pageSize < keys.length
      return {
        objects: keys.slice(start, start + pageSize).map((key) => ({ key })),
        truncated,
        cursor: truncated ? String(start + pageSize) : undefined,
      }
    },
    delete: async (keys) => keys.forEach((key) => objects.delete(key)),
  } satisfies R2Bucket & { objects: unknown }
}
