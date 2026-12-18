import { describe, expect, it } from 'vite-plus/test'
import { bodyWithin } from '../src/index'

const url = 'https://example.com/upload'

// A body sent in pieces with no Content-Length, as a chunked upload is, saying how many of its pieces were read.
function trickled(pieces: number, size: number) {
  let pulled = 0
  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (pulled === pieces) return controller.close()
      pulled++
      controller.enqueue(new Uint8Array(size).fill(97))
    },
  })
  return { request: new Request(url, { method: 'POST', body, duplex: 'half' } as RequestInit), pulled: () => pulled }
}

describe('a request’s body, read within a limit', () => {
  it('is the request again, its body as it was sent, when it fits', async () => {
    const read = await bodyWithin(new Request(url, { method: 'POST', body: 'hello', headers: { 'content-type': 'text/plain' } }), 5)
    expect(await read?.text()).toBe('hello')
    expect(read?.headers.get('content-type')).toBe('text/plain')
    expect(read?.method).toBe('POST')
  })

  it('is the request as it is when it has no body', async () => {
    const asked = new Request(url)
    expect(await bodyWithin(asked, 0)).toBe(asked)
  })

  it('is nothing when its Content-Length says it’s over, without reading a byte of it', async () => {
    const asked = new Request(url, { method: 'POST', body: 'too long', headers: { 'content-length': '8' } })
    expect(await bodyWithin(asked, 7)).toBeUndefined()
    expect(asked.bodyUsed).toBe(false)
  })

  it('is nothing when it’s counted over as it arrives, reading no further than the limit', async () => {
    const { request, pulled } = trickled(100, 10)
    expect(await bodyWithin(request, 25)).toBeUndefined()
    expect(pulled()).toBeLessThan(10)
    const fits = trickled(3, 10)
    expect((await (await bodyWithin(fits.request, 30))!.arrayBuffer()).byteLength).toBe(30)
  })

  it('throws a sentence for a limit that isn’t a number of bytes', async () => {
    await expect(bodyWithin(new Request(url), Number.NaN)).rejects.toThrow('[thinwire] maxBytes is a number of bytes')
  })
})
