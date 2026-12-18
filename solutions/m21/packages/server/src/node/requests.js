const HAS_NO_BODY = ['GET', 'HEAD']

/** Node's request as the web's `Request`, its body as the bytes that came. */
export async function toRequest(req) {
  const chunks = []
  for await (const chunk of req) chunks.push(chunk)
  const headers = new Headers()
  for (const [name, value] of Object.entries(req.headers)) for (const each of [value].flat()) headers.append(name, each)
  const body = HAS_NO_BODY.includes(req.method) ? undefined : Buffer.concat(chunks)
  return new Request(new URL(req.url, `http://${req.headers.host ?? 'localhost'}`), { method: req.method, headers, body })
}

export async function sendResponse(response, res) {
  res.statusCode = response.status
  for (const [name, value] of response.headers) res.setHeader(name, value)
  // As bytes, so a file that isn't text arrives as it was.
  res.end(Buffer.from(await response.arrayBuffer()))
}
