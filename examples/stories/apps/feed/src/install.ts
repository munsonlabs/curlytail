// Where the install beside the page is, from the page: what useInstalledLibrary reads its app.json from.
export const INSTALL = 'curlytail/'

export interface InstalledPages {
  webviews?: Record<string, string>
}

// A story's page, where the install has one: its webview's page, from the install, for the library this page draws.
export function storyPageAt(
  install: InstalledPages | undefined,
  { href, library, story, preview = false }: { href: string; library: string; story: string; preview?: boolean },
) {
  const page = install?.webviews?.['story-page']
  if (!page) return undefined
  const address = new URL(page, new URL(INSTALL, href))
  address.search = new URLSearchParams({ library, story, ...(preview && { channel: 'preview' }) }).toString()
  return address.href
}

// A reader never sees it: only a development build, or a page opened with ?preview (the studio's phone).
export const tryingIt = (search = globalThis.location?.search ?? '', development = !!import.meta.env.DEV) =>
  development || new URLSearchParams(search).has('preview')
