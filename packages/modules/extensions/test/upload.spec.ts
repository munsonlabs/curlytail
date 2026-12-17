import { describe, expect, it, vi } from 'vite-plus/test'
import { zipExtension } from '@curlytail/core/extensions'
import { bytesAsBase64 } from '@curlytail/sdk/client'
import { extensionsClient } from '@curlytail/extensions/client'

const encoder = new TextEncoder()
const zip = zipExtension({ 'dist/chart.js': 'export default {}', 'dist/chart.css': '.c{}', 'dist/README.md': 'hi' })

// The studio's client, its requests answered as the server would, keeping what was sent.
function clientAsking() {
  const sent: { method: string; path: string; body?: any }[] = []
  const requests = {
    api: vi.fn(async (method: string, path: string, body?: unknown) => (sent.push({ method, path, body }), { extensions: [] })),
    bytes: vi.fn(async () => zip),
  }
  return { sent, requests, client: extensionsClient({ requests } as never) }
}

describe('adding an extension from the page', () => {
  it('unzips a zip here, sending only the files a page loads, as base64, with its module and stylesheets', async () => {
    const { sent, client } = clientAsking()
    await client.addExtension('news', { name: 'Chart.zip', zip })
    expect(sent).toEqual([
      {
        method: 'POST',
        path: '/api/extensions/news',
        body: {
          name: 'Chart.zip',
          files: { 'chart.js': bytesAsBase64(encoder.encode('export default {}')), 'chart.css': bytesAsBase64(encoder.encode('.c{}')) },
          manifest: { entry: 'chart.js', styles: ['chart.css'] },
        },
      },
    ])
  })

  it('has the server fetch a zip’s address, as a page seldom may read another site’s, and still unzips it here', async () => {
    const { sent, requests, client } = clientAsking()
    await client.addExtension('news', { url: 'https://blocks.example.com/chart.zip' })
    expect(requests.bytes).toHaveBeenCalledWith('POST', '/api/extensions/news/fetch', { url: 'https://blocks.example.com/chart.zip' })
    expect(sent[0]!.body).toMatchObject({ name: 'chart.zip', from: 'https://blocks.example.com/chart.zip', manifest: { entry: 'chart.js' } })
  })

  it('sends a module’s address as it is, a dev link, and refuses a file that isn’t a zip before sending anything', async () => {
    const { sent, client } = clientAsking()
    await client.addExtension('news', { url: 'http://localhost:5211/src/index.ts' })
    expect(sent[0]!.body).toEqual({ url: 'http://localhost:5211/src/index.ts' })
    await expect(client.addExtension('news', { name: 'x.zip', zip: encoder.encode('<!doctype html>') })).rejects.toMatchObject({ status: 400 })
    expect(sent).toHaveLength(1)
  })
})
