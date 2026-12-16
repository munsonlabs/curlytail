import { markRaw } from 'vue'
import type { StudioModule } from '../types/host'

// Every key the studio reads: one added to StudioModule fails to type-check here until it's listed.
const MODULE_KEYS: Record<keyof StudioModule, true> = {
  name: true,
  pages: true,
  settings: true,
  parts: true,
  routes: true,
  provides: true,
  setup: true,
  plugin: true,
  kitFor: true,
  workspaceFor: true,
  channelsOf: true,
  addressRows: true,
}

export function defineModule<Module extends StudioModule>(module: Module): Module {
  if (typeof module?.name !== 'string' || !module.name) throw new Error('[curlytail] A module needs a name.')
  const unknown = Object.keys(module).filter((key) => !Object.hasOwn(MODULE_KEYS, key))
  if (unknown.length)
    throw new Error(`[curlytail] The module “${module.name}” has ${unknown.map((key) => `“${key}”`).join(', ')}, which the studio doesn’t read.`)
  return markRaw(module)
}
