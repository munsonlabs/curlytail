import { effectScope, inject, onScopeDispose, provide } from 'vue'
import { parsePath, readPath } from '../definitions/paths.js'
import { sourcesIn } from '../kit/sources.js'

const RENDERER = Symbol('curlytail-renderer')

/**
 * What every node of one widget shares: its kit, and reading a value path through the kit's sources, each set up the
 * first time a binding reaches it, inside the widget's own effect scope (`sourcesIn`). `data` and `index` are refs;
 * `context()` is the app's context.
 */
export function createRenderer({ kit, data, index, context }) {
  const scope = effectScope()
  onScopeDispose(() => scope.stop())
  const source = sourcesIn(
    scope,
    (id) => kit().sources[id],
    () => ({ data, index, context: context() }),
  )

  function readValue(path) {
    const { negate, source: id, keys } = parsePath(path)
    const value = readPath(source(id), keys)
    return negate ? !value : value
  }

  return { kit, readValue }
}

export const provideRenderer = (renderer) => provide(RENDERER, renderer)
export const useRenderer = () => inject(RENDERER)
