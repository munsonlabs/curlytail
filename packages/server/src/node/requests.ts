import type { IncomingMessage, ServerResponse } from 'node:http'

const HAS_NO_BODY = ['GET', 'HEAD']

async function bodyOf(req: IncomingMessage): Promise<Uint8Array<ArrayBuffer>> {
  const chunks: Uint8Array[] = []
  for await (const chunk of req) chunks.push(chunk)
  return new Uint8Array(Buffer.concat(chunks))
}

function headersOf(req: IncomingMessage): Headers {
  const headers = new Headers()
  for (const [name, value] of Object.entries(req.headers)) for (const each of [value ?? []].flat()) headers.append(name, each)
  return headers
}

export async function toRequest(req: IncomingMessage): Promise<Request> {
  const method = req.method ?? 'GET'
  const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`)
  const body = HAS_NO_BODY.includes(method) ? undefined : await bodyOf(req)
  return new Request(url, { method, headers: headersOf(req), body })
}

export async function sendResponse(response: Response, res: ServerResponse): Promise<void> {
  res.statusCode = response.status
  for (const [name, value] of response.headers) if (name !== 'set-cookie') res.setHeader(name, value)
  const cookies = response.headers.getSetCookie()
  if (cookies.length) res.setHeader('set-cookie', cookies)
  // As bytes, so a file that isn't text arrives as it was.
  res.end(Buffer.from(await response.arrayBuffer()))
}
