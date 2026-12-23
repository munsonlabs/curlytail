import type { IncomingMessage, ServerResponse } from 'node:http'

const HAS_NO_BODY = ['GET', 'HEAD']

// Read only as the handler reads it (none waiting ahead), so a body over its limit is never held whole, and one passed
// on to next() is still there.
function bodyStreamOf(req: IncomingMessage): ReadableStream<Uint8Array> {
  const chunks = req[Symbol.asyncIterator]()
  return new ReadableStream(
    {
      async pull(stream) {
        const { done, value } = await chunks.next()
        if (done) stream.close()
        else stream.enqueue(new Uint8Array(value))
      },
    },
    { highWaterMark: 0 },
  )
}

function headersOf(req: IncomingMessage): Headers {
  const headers = new Headers()
  for (const [name, value] of Object.entries(req.headers)) for (const each of [value ?? []].flat()) headers.append(name, each)
  return headers
}

export async function toRequest(req: IncomingMessage): Promise<Request> {
  const method = req.method ?? 'GET'
  const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`)
  const body = HAS_NO_BODY.includes(method) ? undefined : bodyStreamOf(req)
  return new Request(url, { method, headers: headersOf(req), body, duplex: 'half' } as RequestInit)
}

export async function sendResponse(response: Response, res: ServerResponse): Promise<void> {
  res.statusCode = response.status
  // A body left unread (one over the limit) would hold the connection: it closes once this is sent.
  if (!res.req.complete) res.setHeader('connection', 'close')
  for (const [name, value] of response.headers) if (name !== 'set-cookie') res.setHeader(name, value)
  const cookies = response.headers.getSetCookie()
  if (cookies.length) res.setHeader('set-cookie', cookies)
  await sendBody(response, res)
}

// As bytes, so a file that isn't text arrives as it was, and a piece at a time as it's made, so an answer that takes a
// minute (the AI's, streamed) is heard as it goes. A client gone stops it.
async function sendBody(response: Response, res: ServerResponse): Promise<void> {
  if (!response.body) return void res.end()
  const reader = response.body.getReader()
  res.once('close', () => void reader.cancel().catch(() => {}))
  for (;;) {
    const { done, value } = await reader.read()
    if (done || res.destroyed) break
    res.write(value)
  }
  res.end()
}
