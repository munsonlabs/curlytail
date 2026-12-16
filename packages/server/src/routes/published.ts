import { PATHS, apiPaths } from '@curlytail/sdk/api'
import { json } from '../answers'
import type { Router } from '../router'

const PUBLISHED_NAME = /^(?:[a-z0-9-]+\/)*[a-z0-9-]+(?:\.[a-z0-9]+)?\.json$/

// A file named by its content's hash never changes, so it's kept for good; any other (the index) can, so it's asked for fresh.
const HASHED_NAME = /\.[a-z0-9]+\.json$/

const cacheFor = (name: string) => (HASHED_NAME.test(name) ? 'public, max-age=31536000, immutable' : 'no-cache')

export function nameProblem(name: string): string | undefined {
  if (!PUBLISHED_NAME.test(name))
    return `"${name}" isn't a published file's name: letters, digits and dashes, a hash after a dot if it has one, ending in .json.`
}

export function publishedRoutes(router: Router) {
  router.get(PATHS.published, async (_request, { storage, rest: name }) => {
    const problem = nameProblem(name)
    if (problem) return json({ error: problem }, 404)
    const file = await storage.read(`published/${name}`)
    if (file === undefined) return json({ error: `Nothing is published as ${name}.` }, 404)
    return new Response(file, { headers: { 'Content-Type': 'application/json', 'Cache-Control': cacheFor(name) } })
  })

  router.put(PATHS.publish, async (request, { storage, rest: name }) => {
    const problem = nameProblem(name)
    if (problem) return json({ error: problem }, 400)
    const text = await request.text()
    try {
      JSON.parse(text)
    } catch {
      return json({ error: 'Send JSON: the body isn’t.' }, 400)
    }
    await storage.write(`published/${name}`, text)
    return json({ published: apiPaths.published(name) }, 201)
  })
}
