// @vitest-environment node
import { describe, expect, it } from 'vite-plus/test'
import { zipExtension } from '@curlytail/core/extensions'
import { routeFor } from '@curlytail/sdk/api'
import { createHandler } from '@curlytail/server'
import { extensionsClient } from '@curlytail/extensions/client'
import extensions from '@curlytail/extensions/server'
import studio from '@curlytail/extensions/studio'

const listed = studio.routes ?? []
const zip = zipExtension({ 'dist/chart.js': 'export default {}' })

// Every route a handler answers with the module that it doesn't without it.
function moduleRoutes() {
  const own = createHandler({ auth: () => ({}) }).routes()
  const all = createHandler({ auth: () => ({}), modules: [extensions] }).routes()
  return all.filter((route) => !own.some((each) => each.method === route.method && each.path === route.path))
}

describe('the module’s routes', () => {
  it('are listed as its server answers them, each with the least role the server holds it to', () => {
    const fromList = listed.flatMap((group) => group.routes).map(({ method, path, role }) => ({ method, path, ...(role && { role }) }))
    expect(fromList).toEqual(expect.arrayContaining(moduleRoutes()))
    expect(fromList).toHaveLength(moduleRoutes().length)
  })

  it('give every request its studio part makes a least role', async () => {
    const calls: string[] = []
    const record = async (method: string, path: string) => (calls.push(`${method} ${path}`), { extensions: [] })
    const client = extensionsClient({
      requests: { api: record, bytes: async (method: string, path: string) => (record(method, path), zip) },
    } as never)
    await client.extensions('news')
    await client.addExtension('news', { name: 'chart.zip', zip })
    await client.addExtension('news', { url: 'https://example.com/chart.zip' })
    await client.addExtension('news', { url: 'https://example.com/src/chart.js' })
    await client.saveExtensionBlocks('news', 'chart.4f2a91c0', {})
    await client.removeExtension('news', 'chart.4f2a91c0')
    await client.keptPaths('news')
    expect(calls.filter((call) => !routeFor(listed, call)?.role)).toEqual([])
    expect(new Set(calls.map((call) => call.split(' ')[0]))).toEqual(new Set(['GET', 'POST', 'PUT', 'DELETE']))
  })
})
