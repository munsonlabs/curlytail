/**
 * How a format's older versions are read now: steps, `{ from, to, changes }`, by the `version` a widget says, since a
 * reader must refuse a newer format it could misread. Each change is code, `{ upgrade, describe }`: an
 * `upgrade(value)` that answers a new value and never changes the one it's given.
 */

/** The version after a format's `steps`: the last one's `to`, else the version it began at. */
export const versionAfter = (steps, first) => steps.at(-1)?.to ?? first

/** `value` with each of `changes` made in order, and the sentences of those that changed something. */
function runSteps(value, changes) {
  const made = []
  let next = value
  for (const change of changes) {
    const changed = change.upgrade(next) ?? next
    if (changed !== next) made.push(change.describe)
    next = changed
  }
  return { value: next, changes: made }
}

/**
 * `value` brought up through a format's `steps`, by the `version` it says, to `to` (`current` unless it says, the
 * newest this Curlytail reads): `{ value, changes, problem? }`. The same value back when it's at `to`. Left as it is,
 * `problem` saying why for validation to refuse it, when it's newer than `current` (a newer Curlytail made it), or no
 * step goes on from its version.
 */
export function upgradeThrough(value, steps, current, what, { to = current } = {}) {
  const version = value?.version
  if (typeof version !== 'number' || version === to) return { value, changes: [] }
  if (version > current) return { value, changes: [], problem: `This ${what} is version ${version}, newer than this Curlytail reads (${current})` }
  if (version > to) return { value, changes: [] }
  if (!steps.some((step) => step.from === version))
    return { value, changes: [], problem: `This ${what} is version ${version}, and nothing brings it up to ${to}` }
  const behind = steps.filter((step) => step.from >= version && step.to <= to).flatMap((step) => step.changes)
  const brought = runSteps(value, behind)
  return { value: { ...brought.value, version: to }, changes: brought.changes }
}

/** Why a widget's version (`what`'s) isn't the one this Curlytail reads (`current`), in a sentence. */
export const versionIssue = (what, version, current) =>
  typeof version === 'number' && version > current
    ? `Made with a newer Curlytail (${what} version ${version}): this one reads up to version ${current}`
    : `Unsupported ${what} version ${String(version)}, expected ${current}`
