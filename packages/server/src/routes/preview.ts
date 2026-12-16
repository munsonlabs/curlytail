import { LIBRARY_ID, PATHS, partOf } from '@curlytail/sdk/api'
import { ServerError, bodyOf, knownLibrary } from '@curlytail/sdk/server'
import { json, nothingPublishedAt } from '../answers'
import { previewFilesProblem } from '../problems/preview'
import { fieldOf } from '../problems/values'
import type { Router } from '../router'

// The files a library's phone preview reads as a site of its own, as its app makes them from the samples.
export function previewRoutes(router: Router) {
  router.put(PATHS.preview, async (request, context) => {
    const library = await knownLibrary(context)
    if (partOf(library)) throw new ServerError('A webview has its library’s preview.')
    const files = fieldOf(await bodyOf(request), 'files')
    const problem = previewFilesProblem(files)
    if (problem) throw new ServerError(problem)
    await context.store.savePreview(library, files as Record<string, unknown>)
    return json({ saved: true })
  })

  // Never kept, as they change with the samples.
  router.get(PATHS.previewFile, async (request, { store, params }) => {
    const text = LIBRARY_ID.test(params.library) ? await store.previewFile(params.library, params.name) : undefined
    if (text === undefined) return nothingPublishedAt(request)
    return new Response(text, { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })
  })
}
