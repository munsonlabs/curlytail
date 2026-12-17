import { createPublication } from '@curlytail/core/editing'

/**
 * A library's widgets published where its app reads them, `/published/<library>/`: one file at a time, the index
 * last, so it never names a file not there yet.
 */
export async function publishLibrary(client, kit, library, widgets) {
  const { files } = createPublication(kit, widgets, { publishedAt: new Date() })
  for (const [name, text] of Object.entries(files)) await client.requests.api('PUT', `/api/published/${library}/${name}`, JSON.parse(text))
  return `Published: the app reads /published/${library}/index.json`
}
