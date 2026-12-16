import { withoutRetired } from '../problems/settings'
import type { Settings } from '../types/index'
import type { JsonFiles } from './json'
import { SETTINGS_FILE } from './places'

export function settingsStore({ readJson, writeJson }: JsonFiles) {
  return {
    settings: async () => withoutRetired(await readJson<Settings>(SETTINGS_FILE, {})),
    saveSettings: (settings: Settings) => writeJson(SETTINGS_FILE, settings),
  }
}
