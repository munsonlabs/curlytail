import { PATHS } from '@curlytail/sdk/api'
import { json } from '../answers.js'

// Letters, digits and dashes, in folders, a hash after a dot if it has one: `stories/widgets/card.k3x9.json`.
const PUBLISHED_NAME = /^(?:[a-z0-9-]+\/)*[a-z0-9-]+(?:\.[a-z0-9]+)?\.json$/
const HASHED_NAME = /\.[a-z0-9]+\.json$/

// A file named by its content's hash never changes, so it's kept for good; any other (the index) can, so it's asked for fresh.
const cacheFor = (name) => (HASHED_NAME.test(name) ? 'public, max-age=31536000, immutable' : 'no-cache')

/** `GET /published/<name>`, for any app, and `PUT /api/published/<name>`, for the studio: JSON only, under a name an app can ask for. */
export function publishedRoutes(router) {
  router.get(PATHS.published, async (_request, { storage, rest: name }) => {
    const text = PUBLISHED_NAME.test(name) ? await storage.read(`published/${name}`) : undefined
    if (text === undefined) return json({ error: `Nothing is published as ${name}.` }, 404)
    return new Response(text, { headers: { 'Content-Type': 'application/json', 'Cache-Control': cacheFor(name) } })
  })

  router.put(PATHS.publish, async (request, { storage, rest: name }) => {
    if (!PUBLISHED_NAME.test(name)) return json({ error: `"${name}" isn't a published file's name.` }, 400)
    const text = await request.text()
    try {
      JSON.parse(text)
    } catch {
      return json({ error: 'Send JSON: the body isn’t.' }, 400)
    }
    await storage.write(`published/${name}`, text)
    return json({ published: `/published/${name}` }, 201)
  })
}
