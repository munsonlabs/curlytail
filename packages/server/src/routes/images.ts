import { PATHS } from '@curlytail/sdk/api'
import { bodyOf, knownLibrary } from '@curlytail/sdk/server'
import { json } from '../answers'
import type { Router } from '../router'

// Each answers the images as they now are, newest first.
export function imageRoutes(router: Router) {
  router.get(PATHS.images, async (_request, context) => json({ images: await context.store.images(await knownLibrary(context)) }))

  router.post(PATHS.images, async (request, context) => {
    const library = await knownLibrary(context)
    return json({ images: await context.store.addImage(library, await bodyOf(request)) }, 201)
  })

  router.delete(PATHS.image, async (_request, context) =>
    json({ images: await context.store.removeImage(await knownLibrary(context), context.params.file) }),
  )
}
