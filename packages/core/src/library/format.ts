import type { TokenValues } from '../types'

export const INDEX_FORMAT = 'blocks-index'
export const INDEX_VERSION = 1

export class LibraryError extends Error {
  override name = 'LibraryError'
}

// FNV-1a: not for security, only so a file's name changes whenever what's in it does.
export function hashText(text: string): string {
  let hash = 0x811c9dc5
  for (let at = 0; at < text.length; at++) hash = Math.imul(hash ^ text.charCodeAt(at), 0x01000193)
  return (hash >>> 0).toString(36)
}

export const hasVars = (vars: unknown): vars is TokenValues =>
  typeof vars === 'object' && vars !== null && !Array.isArray(vars) && Object.keys(vars).length > 0
