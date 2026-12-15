import type { EffectScope } from 'vue'
import type { SetupSource, SourceSetup } from '../types'

export type SourceReader = (id: string) => unknown

// Each set up the first time it's read, once, inside `scope`, so its computeds and watchers stop with it.
export function sourcesIn(scope: EffectScope, specOf: (id: string) => SetupSource | undefined, setupWith: () => SourceSetup): SourceReader {
  const made = new Map<string, unknown>()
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
