import { FONT_FORMATS, IMAGE_FORMATS, LIBRARY_ID, PATHS, fileEnding } from '@curlytail/sdk/api'
import { json } from '../answers'
import type { Router } from '../router'

// A file named by its fingerprint never changes.
const FOREVER = 'public, max-age=31536000, immutable'

// An SVG opened on its own runs no script.
const SANDBOXED = { 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox", 'X-Content-Type-Options': 'nosniff' }

const nothingAt = (request: Request) => json({ error: `Nothing is published at ${new URL(request.url).pathname}.` }, 404)

const file = (bytes: Uint8Array | string, headers: Record<string, string>) => new Response(bytes as BodyInit, { headers })

export function uploadedRoutes(router: Router) {
  router.get(PATHS.publishedImage, async (request, { store, params }) => {
    const bytes = LIBRARY_ID.test(params.library) ? await store.imageFile(params.library, params.file) : undefined
    if (!bytes) return nothingAt(request)
    return file(bytes, { 'Content-Type': IMAGE_FORMATS[fileEnding(params.file)], 'Cache-Control': FOREVER, ...SANDBOXED })
  })

  // Made again as the fonts change, so asked for fresh.
  router.get(PATHS.publishedFontsCss, async (request, { store, params }) => {
    const css = LIBRARY_ID.test(params.library) ? await store.fontsStylesheet(params.library) : undefined
    if (css === undefined) return nothingAt(request)
    return file(css, { 'Content-Type': 'text/css; charset=utf-8', 'Cache-Control': 'no-cache' })
  })

  router.get(PATHS.publishedFont, async (request, { store, params }) => {
    const bytes = LIBRARY_ID.test(params.library) ? await store.fontFile(params.library, params.file) : undefined
    if (!bytes) return nothingAt(request)
    return file(bytes, { 'Content-Type': FONT_FORMATS[fileEnding(params.file)].type, 'Cache-Control': FOREVER })
  })
}
