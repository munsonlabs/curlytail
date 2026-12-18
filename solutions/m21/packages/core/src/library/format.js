/** What a library's published index is: its format and the version of it this Curlytail writes and reads. */
export const INDEX_FORMAT = 'blocks-index'
export const INDEX_VERSION = 1

/** A library that couldn't be read: not there, not JSON, or not a library. */
export class LibraryError extends Error {
  name = 'LibraryError'
}

/** FNV-1a, for file names that change when what's in them does. */
export function hashText(text) {
  let hash = 0x811c9dc5
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193)
  return (hash >>> 0).toString(36)
}

/** Whether a library's `vars` (token values over the kit's themes) has any. */
export const hasVars = (vars) => !!vars && typeof vars === 'object' && !Array.isArray(vars) && Object.keys(vars).length > 0
