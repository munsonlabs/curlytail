import { upgradeThrough, versionAfter } from './steps.js'

/**
 * A widget definition's format: the version it began at, and each step since. A change an older definition would be
 * misread by (a prop moving, a shape changing) is a step, `{ from, to, changes: [{ upgrade, describe }] }`. Nothing
 * published is ever rewritten: every reader upgrades what it reads, so a library published before a step still draws.
 */
export const DEFINITION_STEPS = []

/** The version definitions began at, before any step. */
export const FIRST_DEFINITION_VERSION = 2

/** The newest version of a widget definition this Curlytail reads: what its steps bring one up to. */
export const DEFINITION_VERSION = versionAfter(DEFINITION_STEPS, FIRST_DEFINITION_VERSION)

/**
 * The version an editor writes, which lags the newest a step makes until apps read it: a step ships first, so apps
 * have it before any widget needs it.
 */
export const WRITE_DEFINITION_VERSION = FIRST_DEFINITION_VERSION

/**
 * A definition in the version this Curlytail reads, or `to`: `{ definition, changes, problem? }`, `changes` what each
 * step it went through changed. The same definition back when there's nothing to do, or it can't be brought up
 * (`problem` says why).
 */
export function upgradeDefinition(definition, { to = DEFINITION_VERSION } = {}) {
  const { value, changes, problem } = upgradeThrough(definition, DEFINITION_STEPS, DEFINITION_VERSION, 'widget', { to })
  return { definition: value, changes, ...(problem && { problem }) }
}
