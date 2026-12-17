import type { Formats } from '../types'
import { WRITE_DEFINITION_VERSION } from './definitionSteps'
import { KNOWN_FEATURES } from './features'
import { DEFINITION_VERSION } from './definitionFormat'
import { WRITE_LAYOUT_VERSION } from './layoutSteps'
import { LAYOUT_VERSION } from './layoutFormat'

export const FORMATS: Formats = Object.freeze({
  definition: Object.freeze({ read: DEFINITION_VERSION, write: WRITE_DEFINITION_VERSION }),
  layout: Object.freeze({ read: LAYOUT_VERSION, write: WRITE_LAYOUT_VERSION }),
  features: KNOWN_FEATURES,
})
