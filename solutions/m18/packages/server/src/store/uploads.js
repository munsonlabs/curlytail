import { fileEnding } from '@curlytail/sdk/api'
import { ServerError } from '@curlytail/sdk/server'

const NOT_BASE64 = 'Send the file’s bytes as base64, in data.'

function bytesOf(data) {
  if (typeof data !== 'string') throw new ServerError(NOT_BASE64)
  try {
    return Uint8Array.from(atob(data), (char) => char.charCodeAt(0))
  } catch {
    throw new ServerError(NOT_BASE64)
  }
}

// FNV-1a: the same bytes are the same name, so a file is kept once and, as its name never changes, cached for good.
function fingerprint(bytes) {
  let hash = 0x811c9dc5
  for (const byte of bytes) hash = Math.imul(hash ^ byte, 0x01000193)
  return (hash >>> 0).toString(36).padStart(7, '0')
}

const slug = (name, fallback) =>
  name
    .replace(/\.[a-z0-9]+$/i, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || fallback

export const startsWith = (bytes, starts, from = 0) => starts.some((start) => start.every((byte, at) => bytes[from + at] === byte))

/**
 * `{ name, data }` sent as an upload, checked three ways, its ending, its size and its first bytes, as a name can say
 * anything: `{ name, file, bytes, ending }`, `file` the name it's kept under, with its fingerprint. Else a sentence.
 */
export function acceptUpload(sent, { what, expected, formats, maxBytes, isKind }) {
  const { name, data } = sent && typeof sent === 'object' ? sent : {}
  const ending = fileEnding(typeof name === 'string' ? name : '')
  if (typeof name !== 'string' || !formats[ending]) throw new ServerError(expected)
  const bytes = bytesOf(data)
  if (bytes.length > maxBytes) throw new ServerError(`${name} is over ${maxBytes / 1024 / 1024} MB.`)
  if (!isKind(bytes, ending)) throw new ServerError(`${name} isn’t a ${ending} ${what}: its bytes don’t start as one’s do.`)
  return { name, file: `${slug(name, what)}.${fingerprint(bytes)}.${ending}`, bytes, ending }
}
