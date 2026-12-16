import { vi } from 'vite-plus/test'

const escapeXml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;')

function listing(keys: string[], start: number, pageSize: number) {
  const page = keys.slice(start, start + pageSize).map((key) => `<Contents><Key>${escapeXml(key)}</Key></Contents>`)
  const next = start + pageSize < keys.length ? `<NextContinuationToken>${start + pageSize}</NextContinuationToken>` : ''
  return new Response(`<ListBucketResult>${page.join('')}${next}</ListBucketResult>`)
}

export function fakeS3({ pageSize = 1000 } = {}) {
  const objects = new Map<string, { body: Uint8Array; type: string | null }>()
  const sent: Request[] = []
  const keyOf = (url: URL) => decodeURIComponent(url.pathname.split('/').slice(2).join('/'))

  async function answer(request: Request): Promise<Response> {
    sent.push(request)
    const url = new URL(request.url)
    if (request.method === 'GET' && url.searchParams.get('list-type') === '2') {
      const keys = [...objects.keys()].filter((key) => key.startsWith(url.searchParams.get('prefix') ?? '')).sort()
      return listing(keys, Number(url.searchParams.get('continuation-token') ?? 0), pageSize)
    }
    const key = keyOf(url)
    if (request.method === 'PUT') objects.set(key, { body: new Uint8Array(await request.arrayBuffer()), type: request.headers.get('content-type') })
    if (request.method === 'DELETE') objects.delete(key)
    if (request.method !== 'GET') return new Response(null, { status: 204 })
    const object = objects.get(key)
    return object ? new Response(object.body.slice()) : new Response('<Error><Code>NoSuchKey</Code></Error>', { status: 404 })
  }

  vi.stubGlobal('fetch', async (input: RequestInfo, init?: RequestInit) => answer(new Request(input, init)))
  return { objects, sent }
}
