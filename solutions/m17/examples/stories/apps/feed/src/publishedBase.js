/**
 * Where the feed reads its widgets: `VITE_PUBLISHED`, the studio's `/published/<app id>/` it was built with, else its
 * own `published/`, which `publish.js` writes, as in development.
 */
export function publishedBase({ BASE_URL, VITE_PUBLISHED } = import.meta.env) {
  const base = VITE_PUBLISHED?.trim() || `${BASE_URL}published/`
  return base.endsWith('/') ? base : `${base}/`
}
