import { upgradeThrough, versionAfter } from './steps.js'

/** A layout's format, as a widget's (`definitions.js`): the version it began at, and each step since. */
export const LAYOUT_STEPS = []

export const FIRST_LAYOUT_VERSION = 1

export const LAYOUT_VERSION = versionAfter(LAYOUT_STEPS, FIRST_LAYOUT_VERSION)

/** Lags the version read until the apps out there read the new one, as a widget's does. */
export const WRITE_LAYOUT_VERSION = FIRST_LAYOUT_VERSION

/** A layout in the version this Curlytail reads, or `to`: `{ value, changes, problem? }`. */
export const upgradeLayout = (layout, { to = LAYOUT_VERSION } = {}) => upgradeThrough(layout, LAYOUT_STEPS, LAYOUT_VERSION, 'layout', { to })
