export const fileEnding = (name: string | undefined) => /\.([a-z0-9]+)$/i.exec(name ?? '')?.[1].toLowerCase() ?? ''

// A file's bytes as base64, a piece at a time: a whole file's bytes are too many arguments for one call.
export function bytesAsBase64(bytes: Uint8Array): string {
  let binary = ''
  for (let at = 0; at < bytes.length; at += 0x8000) binary += String.fromCharCode(...bytes.subarray(at, at + 0x8000))
  return btoa(binary)
}

// FNV-1a: the same bytes are the same name, so a file is kept once and, as its name never changes, cached for good.
function fingerprint(bytes: Uint8Array): string {
  let hash = 0x811c9dc5
  for (const byte of bytes) hash = Math.imul(hash ^ byte, 0x01000193)
  return (hash >>> 0).toString(36).padStart(7, '0')
}

const slug = (name: string, fallback: string) =>
  name
    .replace(/\.[a-z0-9]+$/i, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || fallback

// The name an upload is kept under: its own, made safe (`fallback` where nothing's left), its bytes' fingerprint and its ending.
export const keptFileName = (name: string, bytes: Uint8Array, fallback: string) => `${slug(name, fallback)}.${fingerprint(bytes)}.${fileEnding(name)}`
