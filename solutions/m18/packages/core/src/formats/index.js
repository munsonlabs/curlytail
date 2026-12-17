import { DEFINITION_VERSION, WRITE_DEFINITION_VERSION } from './definitions.js'
import { KNOWN_FEATURES } from './features.js'
import { LAYOUT_VERSION, WRITE_LAYOUT_VERSION } from './layouts.js'

/**
 * The formats this Curlytail reads and writes, in one place: for a definition and a layout, the newest version it reads,
 * and the one an editor writes; and the features it knows, by id.
 */
export const FORMATS = Object.freeze({
  definition: Object.freeze({ read: DEFINITION_VERSION, write: WRITE_DEFINITION_VERSION }),
  layout: Object.freeze({ read: LAYOUT_VERSION, write: WRITE_LAYOUT_VERSION }),
  features: KNOWN_FEATURES,
})
