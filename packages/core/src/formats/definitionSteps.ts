import type { Step } from '../types'

export const DEFINITION_STEPS: Step[] = []

export const FIRST_DEFINITION_VERSION = 2

// Lags the version read until the apps out there read the new one: a step ships to readers before anything writes it.
export const WRITE_DEFINITION_VERSION = FIRST_DEFINITION_VERSION
