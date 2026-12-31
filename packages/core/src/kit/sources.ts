import { effectScope } from 'vue'
import type { EffectScope } from 'vue'
import { parsePath, readPath } from '../definitions/paths'
import type { SetupSource, SetupArgs, ValueReader } from '../types'
import { pageStateOf } from './pageState'

export type SourceReader = (id: string) => unknown

// Each set up the first time it's read, once, inside `scope`, so its computeds and watchers stop with it.
export function sourcesIn(
  scope: EffectScope,
  specOf: (id: string) => SetupSource | undefined,
  setupWith: () => Omit<SetupArgs, 'page'>,
): SourceReader {
  const made = new Map<string, unknown>()
  return (id) => {
    if (!made.has(id)) {
      const spec = specOf(id)
      if (!spec) return undefined
      const args = setupWith()
      made.set(
        id,
        scope.run(() => spec.setup({ ...args, page: pageStateOf(spec, args.context) })),
      )
    }
    return made.get(id)
  }
}

export const pathReader =
  (sourceOf: SourceReader): ValueReader =>
  (path) => {
    const { source, keys } = parsePath(path)
    return readPath(sourceOf(source), keys)
  }

// Made in a component's setup, so every scope it hands out stops with the component. Each one stops the one before, so
// sources set up again for a new kit or context stop the old ones rather than piling them up.
export function freshScopes(): () => EffectScope {
  const outer = effectScope()
  let current: EffectScope | undefined
  return () => {
    current?.stop()
    current = outer.run(() => effectScope())!
    return current
  }
}
