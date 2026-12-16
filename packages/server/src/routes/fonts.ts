import { PATHS } from '@curlytail/sdk/api'
import { ServerError, bodyOf, knownLibrary } from '@curlytail/sdk/server'
import { json } from '../answers'
import { fontsProblem } from '../problems/fonts'
import { fieldOf } from '../problems/values'
import type { Router } from '../router'

// Each answers the fonts as they now are: `{ url?, faces?, css? }`.
export function fontRoutes(router: Router) {
  router.get(PATHS.fonts, async (_request, context) => json({ fonts: await context.store.fonts(await knownLibrary(context)) }))

  router.put(PATHS.fonts, async (request, context) => {
    const library = await knownLibrary(context)
    const fonts = fieldOf(await bodyOf(request), 'fonts')
    const problem = fontsProblem(fonts)
    if (problem) throw new ServerError(problem)
    return json({ fonts: await context.store.saveFonts(library, fonts as { url?: unknown; faces?: unknown }) })
  })

  router.post(PATHS.fontFiles, async (request, context) => {
    const library = await knownLibrary(context)
    return json({ fonts: await context.store.addFont(library, await bodyOf(request)) }, 201)
  })

  router.delete(PATHS.fontFile, async (_request, context) =>
    json({ fonts: await context.store.removeFont(await knownLibrary(context), context.params.file) }),
  )
}
