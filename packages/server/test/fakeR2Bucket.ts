import type { R2Bucket } from '../src/cloudflare/index'

export function fakeR2Bucket() {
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
    list: async ({ prefix }) => ({
      objects: [...objects.keys()]
        .filter((key) => key.startsWith(prefix))
        .sort()
        .map((key) => ({ key })),
      truncated: false,
    }),
    delete: async (keys) => keys.forEach((key) => objects.delete(key)),
  } satisfies R2Bucket & { objects: unknown }
}
