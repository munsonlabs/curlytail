import { PATHS } from '@curlytail/sdk/api'
import { ServerError, bodyOf, knownLibrary } from '@curlytail/sdk/server'
import { json } from '../answers.js'

const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value)

// What a request sends and is answered with under `key`; a library that's never had layouts has them as null.
const DRAFTED = [
  { kind: 'drafts', path: PATHS.drafts, key: 'widgets', fits: Array.isArray, expected: 'Send { widgets: [...] }.' },
  { kind: 'layouts', path: PATHS.layouts, key: 'layouts', fits: Array.isArray, expected: 'Send { layouts: [...] }.' },
  { kind: 'theme', path: PATHS.theme, key: 'vars', fits: isObject, expected: 'Send { vars: {...} }.' },
]

// Without one (a script's save, say), it's saved whatever the server has.
const revisionOf = (body) => (Number.isInteger(body?.revision) ? body.revision : undefined)

/** A library's drafts, layouts and look: each answered with its revision, a save sent with an older one refused (409). */
export function draftingRoutes(router) {
  for (const { kind, path, key, fits, expected } of DRAFTED) {
    router.get(path, async (_request, context) => {
      const library = await knownLibrary(context)
      const [value, revisions] = await Promise.all([context.store[kind](library), context.store.revisions(library)])
      return json({ [key]: value ?? null, revision: revisions[kind] })
    })

    router.put(path, async (request, context) => {
      const library = await knownLibrary(context)
      const body = await bodyOf(request)
      if (!fits(body?.[key])) throw new ServerError(expected)
      return json({ [key]: body[key], revision: await context.store.saveKind(library, kind, body[key], revisionOf(body)) })
    })
  }
}
