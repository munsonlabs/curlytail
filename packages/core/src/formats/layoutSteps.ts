import type { Step } from '../types'

export const LAYOUT_STEPS: Step[] = []

export const FIRST_LAYOUT_VERSION = 1

// Lags the version read until the apps out there read the new one, as a widget's does.
export const WRITE_LAYOUT_VERSION = FIRST_LAYOUT_VERSION
