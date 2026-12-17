const hex = (bytes: Uint8Array) => [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('')

// Each path and what's in it, hashed and cut short: the same build is the same name, so it's kept once.
export async function fingerprint(files: Record<string, Uint8Array>): Promise<string> {
  const encoder = new TextEncoder()
  const parts = Object.keys(files)
    .sort()
    .flatMap((path) => [encoder.encode(`${path}\0${files[path]!.length}\0`), files[path]!])
  const joined = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0))
  let at = 0
  for (const part of parts) {
    joined.set(part, at)
    at += part.length
  }
  return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', joined)).slice(0, 6))
}
