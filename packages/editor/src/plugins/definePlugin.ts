import { markRaw } from 'vue'
import type { StudioPlugin } from '../types'

export const PLUGIN_KEYS: readonly (keyof StudioPlugin)[] = [
  'name',
  'panels',
  'bottomBar',
  'top',
  'toolbarStart',
  'toolbar',
  'overlays',
  'themeTools',
  'widgetMenu',
  'commands',
  'shortcuts',
  'tour',
  'setup',
  'provides',
]

export function definePlugin<Plugin extends StudioPlugin>(plugin: Plugin): Plugin {
  if (import.meta.env?.DEV) {
    const unknown = Object.keys(plugin).filter((key) => !PLUGIN_KEYS.includes(key as keyof StudioPlugin))
    if (unknown.length)
      console.warn(`[curlytail] The plugin “${plugin.name}” has ${unknown.map((key) => `“${key}”`).join(', ')}, which the studio doesn’t read.`)
  }
  return markRaw(plugin)
}
