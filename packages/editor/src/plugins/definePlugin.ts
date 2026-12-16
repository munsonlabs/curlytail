import { markRaw } from 'vue'
import type { StudioPlugin } from '../types'

// Every key the studio reads: one added to StudioPlugin fails to type-check here until it's listed.
const PLUGIN_KEYS: Record<keyof StudioPlugin, true> = {
  name: true,
  panels: true,
  bottomBar: true,
  top: true,
  toolbarStart: true,
  toolbar: true,
  overlays: true,
  themeTools: true,
  widgetMenu: true,
  widgetMarks: true,
  commands: true,
  shortcuts: true,
  tour: true,
  setup: true,
  provides: true,
}

export function definePlugin<Plugin extends StudioPlugin>(plugin: Plugin): Plugin {
  if (import.meta.env?.DEV) {
    const unknown = Object.keys(plugin).filter((key) => !Object.hasOwn(PLUGIN_KEYS, key))
    if (unknown.length)
      console.warn(`[curlytail] The plugin “${plugin.name}” has ${unknown.map((key) => `“${key}”`).join(', ')}, which the studio doesn’t read.`)
  }
  return markRaw(plugin)
}
