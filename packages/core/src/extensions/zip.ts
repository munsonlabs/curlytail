import { strToU8, unzipSync, zipSync } from 'fflate'
import type { UnzipFileInfo } from 'fflate'
import type { BundleFound, ExtensionFiles } from '../types'
import { MAX_EXTENSION_BYTES, MOST_EXTENSION_FILES } from './addresses'
import { EXTENSION_TOO_BIG, EXTENSION_TOO_MANY, extensionBundle } from './bundle'

// A Mac's resource forks, and dotfiles: what a zip carries that isn't the build.
const LEFT_OUT = /(^|\/)(__MACOSX|\.)/

// Counted from what the zip says of each file before any is unpacked, so one can't be unpacked past what it can be.
function unpacked(zip: Uint8Array): { files: ExtensionFiles } | { problem: string } {
  let total = 0
  let count = 0
  let problem: string | undefined
  const wanted = (file: UnzipFileInfo): boolean => {
    if (problem || file.name.endsWith('/') || LEFT_OUT.test(file.name)) return false
    total += file.originalSize
    count += 1
    problem = total > MAX_EXTENSION_BYTES ? EXTENSION_TOO_BIG : count > MOST_EXTENSION_FILES ? EXTENSION_TOO_MANY : undefined
    return !problem
  }
  try {
    const files = unzipSync(zip, { filter: wanted })
    return problem ? { problem } : { files }
  } catch {
    return { problem: "That isn't a zip: an extension is its build's files, zipped" }
  }
}

export function unzipExtension(zip: Uint8Array): BundleFound {
  if (!(zip instanceof Uint8Array)) throw new Error("[curlytail] unzipExtension takes a zip's bytes, a Uint8Array")
  if (zip.length > MAX_EXTENSION_BYTES) return { problem: EXTENSION_TOO_BIG }
  const found = unpacked(zip)
  return 'files' in found ? extensionBundle(found.files) : found
}

export const zipExtension = (files: Record<string, string | Uint8Array>): Uint8Array =>
  zipSync(Object.fromEntries(Object.entries(files).map(([path, content]) => [path, typeof content === 'string' ? strToU8(content) : content])))
