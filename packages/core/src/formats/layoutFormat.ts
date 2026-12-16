import type { LayoutDefinition, ReadOptions, Upgraded } from '../types'
import { FIRST_LAYOUT_VERSION, LAYOUT_STEPS } from './layoutSteps'
import { upgradeThrough, versionAfter } from './steps'

export const LAYOUT_VERSION = versionAfter(LAYOUT_STEPS, FIRST_LAYOUT_VERSION)

export function upgradeLayout(layout: LayoutDefinition, { to = LAYOUT_VERSION }: ReadOptions = {}): Upgraded<LayoutDefinition> {
  return upgradeThrough(layout, LAYOUT_STEPS, LAYOUT_VERSION, 'layout', { to })
}
