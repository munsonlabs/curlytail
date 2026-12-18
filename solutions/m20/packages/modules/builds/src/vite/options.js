const APP_ID = /^[a-z0-9][a-z0-9-]{0,62}$/
const SITE_PATH = /^\/(?:[\w.-]+\/)*$/

/** What's wrong with `curlytail()`'s options, as a sentence, or nothing. */
export function optionsProblem(options) {
  if (typeof options !== 'object' || options === null) return "give it the app's options: curlytail({ id, entry, … })"
  const { id, name, entry, at } = options
  if (typeof id !== 'string' || !APP_ID.test(id)) return "it needs an id: the app's, in lowercase letters, digits and dashes (stories)"
  if (name !== undefined && typeof name !== 'string') return "name is the app's name, for people (Stories)"
  if (typeof entry !== 'string' || !entry) return "it needs entry: the app's studio entry, a path from its folder (./src/studio.js)"
  if (at !== undefined && (typeof at !== 'string' || !SITE_PATH.test(at))) return "at is the path it's installed at, from the site's root (/curlytail/)"
}
