import { PATHS, apiPaths } from '@curlytail/sdk/api'
import { json } from '../answers'
import type { Router } from '../router'

// A name with a hash after a dot, or a channel's index, a webview's among them (`index.story-page.preview.json`).
const PUBLISHED_NAME = /^(?:[a-z0-9-]+\/)*(?:[a-z0-9-]+(?:\.[a-z0-9]+)?|index(?:\.[a-z0-9][a-z0-9-]*)?(?:\.preview)?)\.json$/

// A release's files never change, nor does one named by its content's hash, so they're kept for good; a channel's index
// (`index.json`, `index.preview.json`) or any other can, so it's asked for fresh.
const RELEASE_FILE = /^[a-z0-9-]+\/versions\/\d+\//
const HASHED_NAME = /\.[a-z0-9]+\.json$/
const CHANNEL_INDEX = /(?:^|\/)index(?:\.[a-z0-9-]+)*\.json$/

export const neverChanges = (name: string) => RELEASE_FILE.test(name) || (HASHED_NAME.test(name) && !CHANNEL_INDEX.test(name))

const cacheFor = (name: string) => (neverChanges(name) ? 'public, max-age=31536000, immutable' : 'no-cache')

export function nameProblem(name: string): string | undefined {
  if (!PUBLISHED_NAME.test(name))
    return `"${name}" isn't a published file's name: letters, digits and dashes, a hash after a dot if it has one (or a channel's index), ending in .json.`
}

// A library's files are published by its releases, which check who may; this route only writes a file of the studio's
// own, such as the deploy's check, so it can't touch any library's.
function ownFileProblem(name: string): string | undefined {
  if (name.includes('/')) return `"${name}" is in a library's folder: a library's files are published by its releases.`
}

export function publishedRoutes(router: Router) {
  router.get(PATHS.published, async (_request, { storage, rest: name }) => {
    const problem = nameProblem(name)
    if (problem) return json({ error: problem }, 404)
    const file = await storage.read(`published/${name}`)
    if (file === undefined) return json({ error: `Nothing is published as ${name}.` }, 404)
    return new Response(file, { headers: { 'Content-Type': 'application/json', 'Cache-Control': cacheFor(name) } })
  })

  router.put(
    PATHS.publish,
    async (request, { storage, rest: name }) => {
      const problem = nameProblem(name) ?? ownFileProblem(name)
      if (problem) return json({ error: problem }, 400)
      const text = await request.text()
      try {
        JSON.parse(text)
      } catch {
        return json({ error: 'Send JSON: the body isn’t.' }, 400)
      }
      await storage.write(`published/${name}`, text)
      return json({ published: apiPaths.published(name) }, 201)
    },
    'publisher',
  )
}
