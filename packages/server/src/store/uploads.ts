import { fileEnding, partOf } from '@curlytail/sdk/api'
import { ServerError } from '@curlytail/sdk/server'
import { isObject } from '../problems/values'

export interface UploadCheck {
  what: string
  expected: string
  formats: Record<string, unknown>
  maxBytes: number
  isKind: (bytes: Uint8Array, ending: string) => boolean
}

export interface Upload {
  name: string
  file: string
  bytes: Uint8Array
  ending: string
}

const NOT_BASE64 = 'Send the file’s bytes as base64, in data.'

function bytesOf(data: unknown): Uint8Array {
  if (typeof data !== 'string') throw new ServerError(NOT_BASE64)
  try {
    return Uint8Array.from(atob(data), (char) => char.charCodeAt(0))
  } catch {
    throw new ServerError(NOT_BASE64)
  }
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

export const startsWith = (bytes: Uint8Array, starts: number[][], from = 0) =>
  starts.some((start) => start.every((byte, at) => bytes[from + at] === byte))

export function notForWebview(id: string, what: string) {
  const part = partOf(id)
  if (part) throw new ServerError(`A webview has its library’s ${what}: they’re ${part.owner}’s.`)
}

// The bytes are checked, not only the name's ending: a file called logo.png is taken only if it starts as a PNG does.
export function acceptUpload(sent: unknown, { what, expected, formats, maxBytes, isKind }: UploadCheck): Upload {
  const { name, data } = isObject(sent) ? sent : {}
  const ending = fileEnding(typeof name === 'string' ? name : '')
  if (typeof name !== 'string' || !formats[ending]) throw new ServerError(expected)
  const bytes = bytesOf(data)
  if (bytes.length > maxBytes) throw new ServerError(`${name} is over ${maxBytes / 1024 / 1024} MB.`)
  if (!isKind(bytes, ending)) throw new ServerError(`${name} isn’t a ${ending} ${what}: its bytes don’t start as one’s do.`)
  return { name, file: `${slug(name, what)}.${fingerprint(bytes)}.${ending}`, bytes, ending }
}
