import { bodyOf, knownLibrary } from '@curlytail/sdk/server'

const NOTES = 'notes.json'

/** The notes module's server part: a library's notes at `/api/notes/<library>`, kept in the library's folder of its own. */
export default {
  name: 'notes',
  routes(router) {
    router.get('/:library', async (_request, context) => {
      const library = await knownLibrary(context)
      return Response.json({ text: await context.store.library(library).readJson(NOTES, '') })
    })

    router.put('/:library', async (request, context) => {
      const library = await knownLibrary(context)
      const { text } = await bodyOf(request)
      if (typeof text !== 'string') return Response.json({ error: 'Send the notes as { "text": "…" }.' }, { status: 400 })
      await context.store.library(library).writeJson(NOTES, text)
      return Response.json({ text })
    })
  },
}
