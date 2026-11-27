import { DEFINITION_VERSION, WRITE_DEFINITION_VERSION } from './definitions.js'

/** The formats this Curlytail reads and writes, in one place: for a definition, the newest version it reads, and the one an editor writes. */
export const FORMATS = Object.freeze({
  definition: Object.freeze({ read: DEFINITION_VERSION, write: WRITE_DEFINITION_VERSION }),
})
