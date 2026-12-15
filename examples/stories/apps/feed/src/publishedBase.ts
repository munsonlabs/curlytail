type PublishedEnv = Pick<ImportMetaEnv, 'BASE_URL' | 'VITE_PUBLISHED'>

export function publishedBase({ BASE_URL, VITE_PUBLISHED }: PublishedEnv = import.meta.env): string {
  const base = VITE_PUBLISHED?.trim() || `${BASE_URL}published/`
  return base.endsWith('/') ? base : `${base}/`
}
