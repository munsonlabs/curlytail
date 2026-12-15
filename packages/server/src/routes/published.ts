import type { Storage } from '../types/index'

const PUBLISHED_NAME = /^(?:[a-z0-9-]+\/)*[a-z0-9-]+(?:\.[a-z0-9]+)?\.json$/

// Apps read from other sites than the studio's.
const OPEN_TO_APPS = { 'Access-Control-Allow-Origin': '*' }

// A file named by its content's hash never changes, so it's kept for good; any other (the index) can, so it's asked for fresh.
const HASHED_NAME = /\.[a-z0-9]+\.json$/

const cacheFor = (name: string) => (HASHED_NAME.test(name) ? 'public, max-age=31536000, immutable' : 'no-cache')

const json = (body: unknown, status = 200, headers: HeadersInit = {}) => Response.json(body, { status, headers })

export function nameProblem(name: string): string | undefined {
  if (!PUBLISHED_NAME.test(name))
    return `"${name}" isn't a published file's name: letters, digits and dashes, a hash after a dot if it has one, ending in .json.`
}

export async function readPublished(name: string, storage: Storage): Promise<Response> {
  const problem = nameProblem(name)
  if (problem) return json({ error: problem }, 404, OPEN_TO_APPS)
  const file = await storage.read(`published/${name}`)
  if (file === null) return json({ error: `Nothing is published as ${name}.` }, 404, OPEN_TO_APPS)
  return new Response(file, { headers: { 'Content-Type': 'application/json', 'Cache-Control': cacheFor(name), ...OPEN_TO_APPS } })
}

export async function writePublished(name: string, request: Request, storage: Storage): Promise<Response> {
  const problem = nameProblem(name)
  if (problem) return json({ error: problem }, 400)
  const text = await request.text()
  try {
    JSON.parse(text)
  } catch {
    return json({ error: 'Send JSON: the body isn’t.' }, 400)
  }
  await storage.write(`published/${name}`, text)
  return json({ published: `/published/${name}` }, 201)
}

/** The answer to a CORS preflight. */
export const allowApps = () => new Response(null, { status: 204, headers: { ...OPEN_TO_APPS, 'Access-Control-Allow-Methods': 'GET' } })
