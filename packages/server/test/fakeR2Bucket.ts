import type { R2Bucket } from '../src/cloudflare/index'

export function fakeR2Bucket({ pageSize = 1000 } = {}) {
  const objects = new Map<string, { body: Uint8Array; type?: string }>()
  return {
    objects,
    async put(key, value, options) {
      const body = typeof value === 'string' ? new TextEncoder().encode(value) : value
      objects.set(key, { body, type: options?.httpMetadata?.contentType })
    },
    async get(key) {
      const object = objects.get(key)
      if (!object) return null
      return { text: async () => new TextDecoder().decode(object.body), arrayBuffer: async () => object.body.slice().buffer }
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
