import type { JsonFiles } from './json'
import { SETTINGS_FILE } from './places'

export function settingsStore({ readJson, writeJson }: JsonFiles) {
  return {
    settings: () => readJson<Record<string, unknown>>(SETTINGS_FILE, {}),
    saveSettings: (settings: Record<string, unknown>) => writeJson(SETTINGS_FILE, settings),
  }
}
