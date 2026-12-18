const WHOLE = /^https?:\/\//i

/**
 * The page that shows `library` for an app installed at `address`: its app.json's `preview`, from the site's root
 * (`/news.html?library={library}`) or whole, with `{library}`, `{feed}` (`all` when none is picked), `{origin}` (the
 * site's) and `{studio}` filled. Nothing when the app names none.
 */
export function previewPage(preview, { address, library, studio, feed = 'all' }) {
  if (!preview) return undefined
  const origin = new URL(address).origin
  const filled = preview
    .replaceAll('{origin}', origin)
    .replaceAll('{studio}', studio.replace(/\/+$/, ''))
    .replaceAll('{library}', encodeURIComponent(library))
    .replaceAll('{feed}', encodeURIComponent(feed))
  return WHOLE.test(filled) ? filled : `${origin}${filled.startsWith('/') ? '' : '/'}${filled}`
}
