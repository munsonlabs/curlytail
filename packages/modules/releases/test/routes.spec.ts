// @vitest-environment node
import { describe, expect, it } from 'vite-plus/test'
import { createKit } from '@curlytail/core'
import { routeFor } from '@curlytail/sdk/api'
import { createHandler } from '@curlytail/server'
import { releasesClient } from '@curlytail/releases/client'
import releases from '@curlytail/releases/server'
import studio from '@curlytail/releases/studio'

const listed = studio.routes ?? []

// Every route a handler answers with the module that it doesn't without it.
function moduleRoutes() {
  const own = createHandler({ auth: () => ({}) }).routes()
  const all = createHandler({ auth: () => ({}), modules: [releases] }).routes()
  return all.filter((route) => !own.some((each) => each.method === route.method && each.path === route.path))
}

// The studio's client, each request kept as it's made and answered with nothing in particular.
function clientAsking() {
  const calls: string[] = []
  const api = async (method: string, path: string) => (calls.push(`${method} ${path}`), { widgets: [] })
  const requests = { api, readShared: (path: string) => api('GET', path), once: (_key: string, run: () => unknown) => run() }
  const drafted = { drafts: async () => [], theme: async () => ({}), layouts: async () => null, icons: async () => ({}) }
  const client = releasesClient({ base: '', requests, revisions: { sawAll: () => {} }, ...drafted } as never, { kit: () => createKit() })
  return { calls, client }
}

describe('the module’s routes', () => {
  it('are listed as its server answers them, each with the least role the server holds it to', () => {
    const fromList = listed.flatMap((group) => group.routes).map(({ method, path, role }) => ({ method, path, ...(role && { role }) }))
    expect(fromList).toEqual(expect.arrayContaining(moduleRoutes()))
    expect(fromList).toHaveLength(moduleRoutes().length)
  })

  it('give every request its studio part makes to the module a least role', async () => {
    const { calls, client } = clientAsking()
    await client.releases('news')
    await client.publish('news', { widgets: [] })
    await client.deploy('news', 'live', 1)
    await client.restore('news', 1)
    await client.versions('news', 'card')
    await client.version('news', 'card', 1)
    await client.rollback('news', 'card', 1)
    await client.builds('news')
    const own = calls.filter((call) => call.includes('/api/releases/'))
    expect(own.filter((call) => !routeFor(listed, call)?.role)).toEqual([])
    expect(own).toHaveLength(8)
  })
})
