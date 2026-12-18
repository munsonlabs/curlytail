// Where the install beside the page is, from the page: what useInstalledLibrary reads its app.json from.
export const INSTALL = 'curlytail/'

// A reader never sees it: only a development build, or a page opened with ?preview (the studio's phone).
export const tryingIt = (search = globalThis.location?.search ?? '', development = !!import.meta.env.DEV) =>
  development || new URLSearchParams(search).has('preview')
