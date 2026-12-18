import { IMAGE_FORMATS, LIBRARY_ID, PATHS, fileEnding } from '@curlytail/sdk/api'
import { json } from '../answers.js'

// A file named by its fingerprint never changes.
const FOREVER = 'public, max-age=31536000, immutable'

// An SVG opened on its own runs no script.
const SANDBOXED = { 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox", 'X-Content-Type-Options': 'nosniff' }

/** `GET /published/<library>/images/<file>`: an uploaded image as apps load it, open, cached for good. */
export function uploadedRoutes(router) {
  router.get(PATHS.publishedImage, async (request, { store, params }) => {
    const bytes = LIBRARY_ID.test(params.library) ? await store.imageFile(params.library, params.file) : undefined
    if (!bytes) return json({ error: `Nothing is published at ${new URL(request.url).pathname}.` }, 404)
    return new Response(bytes, { headers: { 'Content-Type': IMAGE_FORMATS[fileEnding(params.file)], 'Cache-Control': FOREVER, ...SANDBOXED } })
  })
}
