import type { Formats } from '../types'
import { WRITE_DEFINITION_VERSION } from './definitionSteps'
import { DEFINITION_VERSION } from './definitions'

export const FORMATS: Formats = Object.freeze({
  definition: Object.freeze({ read: DEFINITION_VERSION, write: WRITE_DEFINITION_VERSION }),
})
