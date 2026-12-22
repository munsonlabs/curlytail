const READS = ['GET', 'HEAD']

async function tagOf(bytes: ArrayBuffer): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-1', bytes))
  return `W/"${btoa(String.fromCharCode(...digest)).replace(/=+$/, '')}"`
}

// Weakly, so a tag still matches once the answer is compressed: `W/"x"` and `"x"` name the same answer.
const opaque = (tag: string) => tag.trim().replace(/^W\//, '')

const namesTag = (ifNoneMatch: string | null, tag: string) =>
  !!ifNoneMatch && (ifNoneMatch.trim() === '*' || ifNoneMatch.split(',').some((each) => opaque(each) === opaque(tag)))

function notModified(headers: Headers): Response {
  const kept = new Headers(headers)
  for (const name of ['content-length', 'content-encoding']) kept.delete(name)
  return new Response(null, { status: 304, headers: kept })
}

export async function withETag(request: Request, response: Response): Promise<Response> {
  if (!READS.includes(request.method) || response.status !== 200 || !response.body) return response
  const asked = request.headers.get('if-none-match')
  const given = response.headers.get('etag')
  if (given) return namesTag(asked, given) ? notModified(response.headers) : response
  const bytes = await response.arrayBuffer()
  const headers = new Headers(response.headers)
  headers.set('etag', await tagOf(bytes))
  return namesTag(asked, headers.get('etag')!) ? notModified(headers) : new Response(bytes, { statusText: response.statusText, headers })
}
