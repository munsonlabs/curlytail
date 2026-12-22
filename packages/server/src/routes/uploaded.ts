import { FONT_FORMATS, IMAGE_FORMATS, LIBRARY_ID, PATHS, fileEnding } from '@curlytail/sdk/api'
import { SANDBOXED_HEADERS } from '@curlytail/sdk/server'
import { CACHED_FOR_GOOD, nothingPublishedAt } from '../answers'
import type { Router } from '../router'
import type { Store } from '../store/index'

const file = (bytes: Uint8Array | string, headers: Record<string, string>) => new Response(bytes as BodyInit, { headers })

// A library with no fonts has an empty stylesheet, so a page can link any library's without first asking if it has one.
async function fontsStylesheetOf(store: Store, library: string): Promise<string | undefined> {
  if (!LIBRARY_ID.test(library)) return undefined
  return (await store.fontsStylesheet(library)) ?? ((await store.has(library)) ? '' : undefined)
}

// Each file is named by its fingerprint, so it never changes and is cached for good.
export function uploadedRoutes(router: Router) {
  router.get(PATHS.publishedImage, async (request, { store, params }) => {
    const bytes = LIBRARY_ID.test(params.library) ? await store.imageFile(params.library, params.file) : undefined
    if (!bytes) return nothingPublishedAt(request)
    return file(bytes, { 'Content-Type': IMAGE_FORMATS[fileEnding(params.file)], 'Cache-Control': CACHED_FOR_GOOD, ...SANDBOXED_HEADERS })
  })

  // Made again as the fonts change, so asked for fresh.
  router.get(PATHS.publishedFontsCss, async (request, { store, params }) => {
    const css = await fontsStylesheetOf(store, params.library)
    if (css === undefined) return nothingPublishedAt(request)
    return file(css, { 'Content-Type': 'text/css; charset=utf-8', 'Cache-Control': 'no-cache' })
  })

  router.get(PATHS.publishedFont, async (request, { store, params }) => {
    const bytes = LIBRARY_ID.test(params.library) ? await store.fontFile(params.library, params.file) : undefined
    if (!bytes) return nothingPublishedAt(request)
    return file(bytes, { 'Content-Type': FONT_FORMATS[fileEnding(params.file)].type, 'Cache-Control': CACHED_FOR_GOOD })
  })
}
