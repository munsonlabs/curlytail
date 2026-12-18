/**
 * A kit's sources as they're read, `sourceOf(id)`: each set up the first time it's asked for, once, inside `scope` (so
 * its computeds and watchers stop with it), from `specOf(id)` and what `setupWith()` gives its `setup` (`data`,
 * `index`, `context`). Undefined for an id `specOf` has no source for.
 */
export function sourcesIn(scope, specOf, setupWith) {
  const made = new Map()
  return (id) => {
    if (!made.has(id)) {
      const spec = specOf(id)
      if (!spec) return undefined
      made.set(
        id,
        scope.run(() => spec.setup(setupWith())),
      )
    }
    return made.get(id)
  }
}
