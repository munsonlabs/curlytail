import { type DraftedKind, type FeedAddress, PATHS, feedsOf, keptSamples } from '@curlytail/sdk/api'
import { ServerError, bodyOf, knownLibrary } from '@curlytail/sdk/server'
import { json } from '../answers'
import { iconSetProblem } from '../problems/icons'
import { samplesProblem } from '../problems/samples'
import { fieldOf, isObject } from '../problems/values'
import type { Router } from '../router'

interface Drafted {
  kind: DraftedKind
  path: string
  key: string
  fits: (value: unknown) => boolean
  expected: string
}

// What a request sends and is answered with under `key`; a library that's never had layouts has them as null.
const DRAFTED: Drafted[] = [
  { kind: 'drafts', path: PATHS.drafts, key: 'widgets', fits: Array.isArray, expected: 'Send { widgets: [...] }.' },
  { kind: 'layouts', path: PATHS.layouts, key: 'layouts', fits: Array.isArray, expected: 'Send { layouts: [...] }.' },
  { kind: 'theme', path: PATHS.theme, key: 'vars', fits: isObject, expected: 'Send { vars: {...} }.' },
]

const isLookOrigin = (value: unknown) =>
  isObject(value) && isObject(value.base) && Object.values(value.base).every((token) => typeof token === 'string')

// Without one (a script's save, say), it's saved whatever the server has.
const revisionOf = (body: unknown) => {
  const revision = fieldOf(body, 'revision')
  return Number.isInteger(revision) ? (revision as number) : undefined
}

function draftedRoutes(router: Router, { kind, path, key, fits, expected }: Drafted) {
  router.get(path, async (_request, context) => {
    const library = await knownLibrary(context)
    const [value, revisions] = await Promise.all([context.store[kind](library), context.store.revisions(library)])
    return json({ [key]: value ?? null, revision: revisions[kind] })
  })

  router.put(path, async (request, context) => {
    const library = await knownLibrary(context)
    const body = await bodyOf(request)
    const value = fieldOf(body, key)
    if (!fits(value)) throw new ServerError(expected)
    return json({ [key]: value, revision: await context.store.saveKind(library, kind, value, revisionOf(body)) })
  })
}

// A library's drafts, look and layouts, each with its revision, and its icon set, the template's look it last took and its
// samples, each saved whole.
export function draftingRoutes(router: Router) {
  for (const drafted of DRAFTED) draftedRoutes(router, drafted)

  router.get(PATHS.icons, async (_request, context) => json({ icons: await context.store.icons(await knownLibrary(context)) }))

  router.put(PATHS.icons, async (request, context) => {
    const library = await knownLibrary(context)
    const icons = fieldOf(await bodyOf(request), 'icons')
    const problem = iconSetProblem(icons)
    if (problem) throw new ServerError(problem)
    await context.store.saveIcons(library, icons as Record<string, unknown>)
    return json({ icons })
  })

  router.get(PATHS.themeTemplate, async (_request, context) => json({ template: await context.store.themeTemplate(await knownLibrary(context)) }))

  router.put(PATHS.themeTemplate, async (request, context) => {
    const library = await knownLibrary(context)
    const template = fieldOf(await bodyOf(request), 'template')
    if (template !== null && !isLookOrigin(template)) throw new ServerError('Send { template: { base: { "<token>": "<value>" } } }, or null.')
    await context.store.saveThemeTemplate(library, template as Record<string, unknown> | null)
    return json({ template })
  })

  router.get(PATHS.samples, async (_request, context) => json({ samples: await context.store.samples(await knownLibrary(context)) }))

  router.put(PATHS.samples, async (request, context) => {
    const library = await knownLibrary(context)
    const samples = fieldOf(await bodyOf(request), 'samples')
    const problem = samplesProblem(samples)
    if (problem) throw new ServerError(problem)
    const sent = samples as { feeds?: FeedAddress[]; url?: string; list?: unknown[] }
    const kept = keptSamples({ feeds: feedsOf(sent), list: sent.list })
    await context.store.saveSamples(library, kept)
    return json({ samples: kept })
  })
}
