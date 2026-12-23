export const fileEnding = (name: string | undefined) => /\.([a-z0-9]+)$/i.exec(name ?? '')?.[1].toLowerCase() ?? ''

// A file's bytes as base64, a piece at a time: a whole file's bytes are too many arguments for one call.
export function bytesAsBase64(bytes: Uint8Array): string {
  let binary = ''
  for (let at = 0; at < bytes.length; at += 0x8000) binary += String.fromCharCode(...bytes.subarray(at, at + 0x8000))
  return btoa(binary)
}
