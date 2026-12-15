// Letters, digits and dashes, in folders, a hash after a dot if it has one: `stories/widgets/card.k3x9.json`.
const PUBLISHED_NAME = /^(?:[a-z0-9-]+\/)*[a-z0-9-]+(?:\.[a-z0-9]+)?\.json$/
const HASHED_NAME = /\.[a-z0-9]+\.json$/

// Apps read from other sites than the studio's.
const OPEN_TO_APPS = { 'Access-Control-Allow-Origin': '*' }

// A file named by its content's hash never changes, so it's kept for good; any other (the index) can, so it's asked for fresh.
const cacheFor = (name) => (HASHED_NAME.test(name) ? 'public, max-age=31536000, immutable' : 'no-cache')

/** `GET /published/<name>`, for any app. */
export async function readPublished(name, storage) {
  const text = PUBLISHED_NAME.test(name) ? await storage.read(`published/${name}`) : null
  if (text === null) return Response.json({ error: `Nothing is published as ${name}.` }, { status: 404, headers: OPEN_TO_APPS })
  return new Response(text, { headers: { 'Content-Type': 'application/json', 'Cache-Control': cacheFor(name), ...OPEN_TO_APPS } })
}

/** `PUT /api/published/<name>`, for the studio: JSON only, under a name an app can ask for. */
export async function writePublished(name, request, storage) {
  if (!PUBLISHED_NAME.test(name)) return Response.json({ error: `"${name}" isn't a published file's name.` }, { status: 400 })
  const text = await request.text()
  try {
    JSON.parse(text)
  } catch {
    return Response.json({ error: 'Send JSON: the body isn’t.' }, { status: 400 })
  }
  await storage.write(`published/${name}`, text)
  return Response.json({ published: `/published/${name}` }, { status: 201 })
}

/** The answer to a browser asking, before it reads, whether another site may. */
export const allowApps = () => new Response(null, { status: 204, headers: { ...OPEN_TO_APPS, 'Access-Control-Allow-Methods': 'GET' } })
