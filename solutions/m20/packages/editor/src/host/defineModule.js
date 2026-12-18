import { markRaw } from 'vue'

/** Everything a module's studio part may have: anything else is a typo the studio would never read. */
export const MODULE_KEYS = ['name', 'pages', 'settings', 'parts', 'routes', 'provides', 'setup', 'plugin']

/** A module's studio part, checked: no name, or a key the studio doesn't read, is a programmer's mistake, thrown as a sentence. */
export function defineModule(module) {
  if (typeof module?.name !== 'string' || !module.name) throw new Error('[curlytail] A module needs a name.')
  const unknown = Object.keys(module).filter((key) => !MODULE_KEYS.includes(key))
  if (unknown.length)
    throw new Error(`[curlytail] The module “${module.name}” has ${unknown.map((key) => `“${key}”`).join(', ')}, which the studio doesn’t read.`)
  return markRaw(module)
}
