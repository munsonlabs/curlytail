import type { Kit } from '../../types'
import { withoutNot } from '../paths'
import { undeclaredOpenPath } from '../valuesInScope'
import type { TypeOf } from '../valuesInScope'

export const openPathWarning = (path: string): string => `"${withoutNot(path)}" isn't declared in the kit: check the spelling, or declare it`

// The scope as it was, noting each path it's asked that reads an open source through no field it declares.
export function noticingOpenPaths(kit: Kit, typeOf: TypeOf): { typeOf: TypeOf; undeclared: () => string[] } {
  const noticed = new Set<string>()
  return {
    typeOf: (path) => {
      if (undeclaredOpenPath(kit, path)) noticed.add(withoutNot(path))
      return typeOf(path)
    },
    undeclared: () => [...noticed],
  }
}
