import type { CurlytailOptions } from '../types/index'

const APP_ID = /^[a-z0-9][a-z0-9-]{0,62}$/
const SITE_PATH = /^\/(?:[\w.-]+\/)*$/
const PREVIEW = /^(?:\/|\{origin\}|\{studio\}|https?:\/\/)/

export function optionsProblem(options: unknown): string | undefined {
  if (typeof options !== 'object' || options === null) return "give it the app's options: curlytail({ id, entry, … })"
  const { id, name, entry, at, preview } = options as Partial<Record<keyof CurlytailOptions, unknown>>
  if (typeof id !== 'string' || !APP_ID.test(id)) return "it needs an id: the app's, in lowercase letters, digits and dashes (stories)"
  if (name !== undefined && typeof name !== 'string') return "name is the app's name, for people (Stories)"
  if (typeof entry !== 'string' || !entry) return "it needs entry: the app's studio entry, a path from its folder (./src/studio.ts)"
  if (at !== undefined && (typeof at !== 'string' || !SITE_PATH.test(at)))
    return "at is the path it's installed at, from the site's root (/curlytail/)"
  if (preview !== undefined && (typeof preview !== 'string' || !PREVIEW.test(preview)))
    return "preview is the page that shows a library, from the site's root (/news.html?library={library})"
  return undefined
}
