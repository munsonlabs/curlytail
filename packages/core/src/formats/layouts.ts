import { FIRST_LAYOUT_VERSION, LAYOUT_STEPS } from './layoutSteps'
import { versionAfter } from './steps'

export const LAYOUT_VERSION = versionAfter(LAYOUT_STEPS, FIRST_LAYOUT_VERSION)
