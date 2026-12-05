/**
 * Each milestone's solution of `@curlytail/core`, loaded, for the site's live previews: `coreAt(5)` is the newest
 * solution at or before milestone 5, so a chapter can preview with the code it has just built.
 */
const cores = import.meta.glob('../solutions/*/packages/core/src/index.js', { eager: true })

const byMilestone = Object.entries(cores)
  .map(([path, entry]) => [Number(/\/m(\d+)\//.exec(path)[1]), entry])
  .sort(([a], [b]) => a - b)

export function coreAt(milestone) {
  const found = byMilestone.filter(([m]) => m <= milestone).at(-1) ?? byMilestone[0]
  return found[1]
}
