import { fileEnding, keptFileName, partOf } from '@curlytail/sdk/api'
import { ServerError } from '@curlytail/sdk/server'
import { isObject } from '../problems/values'

interface UploadCheck {
  what: string
  expected: string
  formats: Record<string, unknown>
  maxBytes: number
  isKind: (bytes: Uint8Array, ending: string) => boolean
}

interface Upload {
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
  return { name, file: keptFileName(name, bytes, what), bytes, ending }
}
