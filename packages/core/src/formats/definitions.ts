import type { Definition, ReadOptions, Upgraded } from '../types'
import { DEFINITION_STEPS, FIRST_DEFINITION_VERSION } from './definitionSteps'
import { upgradeThrough, versionAfter } from './steps'

export const DEFINITION_VERSION = versionAfter(DEFINITION_STEPS, FIRST_DEFINITION_VERSION)

export function upgradeDefinition(definition: Definition, { to = DEFINITION_VERSION }: ReadOptions = {}): Upgraded<Definition> {
  return upgradeThrough(definition, DEFINITION_STEPS, DEFINITION_VERSION, 'widget', { to })
}
