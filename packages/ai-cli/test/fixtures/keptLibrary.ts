import { type IncomingMessage, createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { keptFileName } from '@curlytail/sdk/api'

// A studio's server of the test's own, keeping one library, news: its drafts, look and layouts saved whole, each with
// its revision, and its images, as the studio's server keeps them.

export interface KeptLibrary {
  base: string
  close(): void
}

// What each kind is sent and answered under.
const KEYS: Record<string, string> = { drafts: 'widgets', theme: 'vars', layouts: 'layouts' }

const bodyOf = async (request: IncomingMessage) => {
  let text = ''
  for await (const chunk of request) text += String(chunk)
  return text ? JSON.parse(text) : {}
}

export async function keptLibrary(): Promise<KeptLibrary> {
  const kept: Record<string, unknown> = { drafts: [], theme: { '--w-text': '#111111' }, layouts: null }
  const revisions: Record<string, number> = { drafts: 0, theme: 0, layouts: 0 }
  const images: { file: string; name: string; size: number; url: string }[] = []

  const site = createServer(async (request, response) => {
    const answer = (status: number, body: unknown) => response.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(body))
    const kind = /^\/api\/libraries\/news\/(drafts|theme|layouts)$/.exec(request.url ?? '')?.[1]
    if (kind && request.method === 'GET') return answer(200, { [KEYS[kind]!]: kept[kind], revision: revisions[kind] })
    if (kind && request.method === 'PUT') {
      const body = await bodyOf(request)
      kept[kind] = body[KEYS[kind]!]
      return answer(200, { [KEYS[kind]!]: kept[kind], revision: ++revisions[kind]! })
    }
    if (request.url === '/api/libraries/news/images' && request.method === 'POST') {
      const { name, data } = await bodyOf(request)
      const bytes = Buffer.from(data, 'base64')
      const file = keptFileName(name, bytes, 'image')
      images.unshift({ file, name, size: bytes.length, url: `/published/news/images/${file}` })
      return answer(201, { images })
    }
    answer(404, { error: 'Not here' })
  })
  await new Promise<void>((resolve) => site.listen(0, '127.0.0.1', resolve))
  return { base: `http://127.0.0.1:${(site.address() as AddressInfo).port}`, close: () => site.close() }
}
