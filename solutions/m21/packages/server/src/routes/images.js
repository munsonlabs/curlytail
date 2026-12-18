import { PATHS } from '@curlytail/sdk/api'
import { bodyOf, knownLibrary } from '@curlytail/sdk/server'
import { json } from '../answers.js'

/** A library's images, listed and uploaded, each answering them as they now are, newest first. */
export function imageRoutes(router) {
  router.get(PATHS.images, async (_request, context) => json({ images: await context.store.images(await knownLibrary(context)) }))

  router.post(PATHS.images, async (request, context) => {
    const library = await knownLibrary(context)
    return json({ images: await context.store.addImage(library, await bodyOf(request)) }, 201)
  })
}
