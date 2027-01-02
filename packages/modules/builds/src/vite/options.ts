import { APP_ID } from '../appId'
import type { CurlytailOptions } from '../types/index'

const SITE_PATH = /^\/(?:[\w.-]+\/)*$/
const PREVIEW = /^(?:\/|\{origin\}|\{studio\}|https?:\/\/)/
const ADDRESS = /^https?:\/\//

// A query, so it's the webview's own page the studio opens, only asking it for something else.
const isPreviews = (previews: unknown, webviews: unknown): boolean =>
  typeof previews === 'object' &&
  previews !== null &&
  !Array.isArray(previews) &&
  Object.entries(previews).every(([webview, query]) => Object.hasOwn(Object(webviews), webview) && typeof query === 'string' && query.startsWith('?'))

const isPages = (webviews: unknown): boolean =>
  typeof webviews === 'object' &&
  webviews !== null &&
  !Array.isArray(webviews) &&
  Object.entries(webviews).every(([webview, page]) => APP_ID.test(webview) && typeof page === 'string' && !!page)

export function optionsProblem(options: unknown): string | undefined {
  if (typeof options !== 'object' || options === null) return "give it the app's options: curlytail({ id, entry, … })"
  const { id, name, entry, webviews, webviewPreviews, base, webviewsBase, preview, element, devStudio, label } = options as Partial<
    Record<keyof CurlytailOptions, unknown>
  >
  if (typeof id !== 'string' || !APP_ID.test(id)) return "it needs an id: the app's, in lowercase letters, digits and dashes (stories)"
  if (name !== undefined && typeof name !== 'string') return "name is the app's name, for people (Stories)"
  if (typeof entry !== 'string' || !entry) return "it needs entry: the app's studio entry, a path from its folder (./src/studio.ts)"
  if (webviews !== undefined && !isPages(webviews))
    return "webviews are each webview's page by its id, a folder with a Vite app in it, from the app's folder ({ 'story-page': '../story-page' })"
  if (webviewPreviews !== undefined && !isPreviews(webviewPreviews, webviews))
    return "webviewPreviews are the query a webview's page is previewed with, by the id its webviews gives it ({ clips: '?endpoint={studio}/…' })"
  if (base !== undefined && (typeof base !== 'string' || !SITE_PATH.test(base)))
    return "base is the path it's installed at, from the site's root (/curlytail/)"
  if (
    webviewsBase !== undefined &&
    (typeof webviewsBase !== 'string' || !SITE_PATH.test(webviewsBase) || webviewsBase.startsWith(typeof base === 'string' ? base : '/curlytail/'))
  )
    return "webviewsBase is where the webviews' pages go, from the site's root, apart from the install (/news/webviews/)"
  if (preview !== undefined && (typeof preview !== 'string' || !PREVIEW.test(preview)))
    return "preview is the page that shows a library, from the site's root (/news.html?library={library})"
  if (element !== undefined && typeof element !== 'boolean' && (typeof element !== 'string' || !element))
    return "element is true (the studio entry's kit), or a module of the app's whose default export is { kit, context } (./src/element.ts)"
  if (devStudio !== undefined && (typeof devStudio !== 'string' || !ADDRESS.test(devStudio)))
    return 'devStudio is the address of the studio you work with (http://…): STUDIO names a site’s own'
  if (label !== undefined && (typeof label !== 'string' || !label.trim())) return 'label is what people call the build (5.20.0)'
  return undefined
}
