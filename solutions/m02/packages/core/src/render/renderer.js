import { inject, provide } from 'vue'
import { parsePath, readPath } from '../definitions/paths.js'

const RENDERER = Symbol('curlytail-renderer')

/**
 * What every node of one widget shares: reading a value path. `values()` is what paths read, by source
 * (`{ story: { title } }`), read each time so a change draws again.
 */
export function createRenderer({ values }) {
  function readValue(path) {
    const { negate, source, keys } = parsePath(path)
    const value = readPath(values()?.[source], keys)
    return negate ? !value : value
  }
  return { readValue }
}

export const provideRenderer = (renderer) => provide(RENDERER, renderer)
export const useRenderer = () => inject(RENDERER)
