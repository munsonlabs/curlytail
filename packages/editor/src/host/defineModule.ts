import { markRaw } from 'vue'
import type { StudioModule } from '../types/host'

export const MODULE_KEYS: readonly (keyof StudioModule)[] = ['name', 'pages', 'settings', 'parts', 'routes', 'provides', 'setup', 'plugin']

export function defineModule<Module extends StudioModule>(module: Module): Module {
  if (typeof module?.name !== 'string' || !module.name) throw new Error('[curlytail] A module needs a name.')
  const unknown = Object.keys(module).filter((key) => !MODULE_KEYS.includes(key as keyof StudioModule))
  if (unknown.length)
    throw new Error(`[curlytail] The module “${module.name}” has ${unknown.map((key) => `“${key}”`).join(', ')}, which the studio doesn’t read.`)
  return markRaw(module)
}
