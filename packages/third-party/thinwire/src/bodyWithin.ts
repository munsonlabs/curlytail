function joined(chunks: Uint8Array[], size: number): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(size)
  let at = 0
  for (const chunk of chunks) {
    bytes.set(chunk, at)
    at += chunk.byteLength
  }
  return bytes
}

// The rest of an over-long body is left unread, never cancelled: Node cancelling a request's stream drops its socket,
// and the answer saying why with it.
export async function bodyWithin(request: Request, maxBytes: number): Promise<Request | undefined> {
  if (!(maxBytes >= 0)) throw new RangeError(`[thinwire] maxBytes is a number of bytes, 0 or more, not ${maxBytes}`)
  if (!request.body) return request
  if (Number(request.headers.get('content-length')) > maxBytes) return undefined
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  for (let read = await reader.read(); !read.done; read = await reader.read()) {
    size += read.value.byteLength
    if (size > maxBytes) return undefined
    chunks.push(read.value)
  }
  return new Request(request, { method: request.method, body: joined(chunks, size) })
}
