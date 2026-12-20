import { PATHS } from '@curlytail/sdk/api'
import { ServerError, bodyOf } from '@curlytail/sdk/server'
import { json } from '../answers'
import { settingsProblem } from '../problems/settings'
import { fieldOf } from '../problems/values'
import type { Router } from '../router'
import type { ServerModule } from '../types/index'

export function settingsRoutes(router: Router, modules: readonly ServerModule[]) {
  router.get(PATHS.settings, async (_request, { store }) => json({ settings: await store.settings() }))

  router.put(
    PATHS.settings,
    async (request, { store }) => {
      const settings = fieldOf(await bodyOf(request), 'settings')
      const problem = settingsProblem(settings, modules)
      if (problem) throw new ServerError(problem)
      await store.saveSettings(settings as Record<string, unknown>)
      return json({ settings })
    },
    'publisher',
  )
}
