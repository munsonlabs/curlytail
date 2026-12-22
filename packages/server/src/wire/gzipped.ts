const TEXT = /^(text\/|application\/(json|javascript|xml|manifest\+json|[\w.+-]+\+(json|xml))|image\/svg\+xml)/i

// `gzip` named, or `*`, and not with q=0.
function acceptsGzip(acceptEncoding: string | null): boolean {
  return (acceptEncoding ?? '').split(',').some((each) => {
    const [coding = '', ...params] = each.split(';').map((part) => part.trim().toLowerCase())
    return (coding === 'gzip' || coding === '*') && !params.some((param) => /^q=0(\.0*)?$/.test(param))
  })
}

// Below this, gzip's own header and footer outweigh what it saves.
const MIN_BYTES = 1024

export async function gzipped(request: Request, response: Response): Promise<Response> {
  const type = response.headers.get('content-type') ?? ''
  if (!response.body || !TEXT.test(type) || response.headers.has('content-encoding')) return response
  const headers = new Headers(response.headers)
  headers.append('vary', 'accept-encoding')
  const bytes = await response.arrayBuffer()
  if (!acceptsGzip(request.headers.get('accept-encoding')) || bytes.byteLength < MIN_BYTES)
    return new Response(bytes, { status: response.status, statusText: response.statusText, headers })
  headers.set('content-encoding', 'gzip')
  headers.delete('content-length')
  const body = new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'))
  return new Response(body, { status: response.status, statusText: response.statusText, headers })
}
