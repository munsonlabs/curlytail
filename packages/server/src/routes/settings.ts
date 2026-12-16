import { PATHS } from '@curlytail/sdk/api'
import { ServerError, bodyOf } from '@curlytail/sdk/server'
import { json } from '../answers'
import { settingsProblem, withoutRetired } from '../problems/settings'
import { fieldOf } from '../problems/values'
import type { Router } from '../router'
import type { Settings } from '../types/index'

// The studio's own, not a library's: the addresses it opens what's published at, and its branding.
export function settingsRoutes(router: Router) {
  router.get(PATHS.settings, async (_request, { store }) => json({ settings: await store.settings() }))

  router.put(PATHS.settings, async (request, { store }) => {
    const settings = withoutRetired(fieldOf(await bodyOf(request), 'settings'))
    const problem = settingsProblem(settings)
    if (problem) throw new ServerError(problem)
    await store.saveSettings(settings as Settings)
    return json({ settings })
  })
}
