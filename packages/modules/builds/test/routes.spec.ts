// @vitest-environment node
import { describe, expect, it } from 'vite-plus/test'
import { routeFor } from '@curlytail/sdk/api'
import { createHandler } from '@curlytail/server'
import builds from '@curlytail/builds/server'
import studio from '@curlytail/builds/studio'
import { buildsClient } from '@curlytail/builds/node'

const listed = studio.routes ?? []

// Every route a handler answers with the module that it doesn't without it.
function moduleRoutes() {
  const own = createHandler({ auth: () => ({}) }).routes()
  const all = createHandler({ auth: () => ({}), modules: [builds] }).routes()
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
    const api = async (method: string, path: string) => void calls.push(`${method} ${path}`)
    const client = buildsClient({ requests: { api } } as never)
    await client.everyLibrary()
    await client.libraryApps('news')
    await client.setLibraryApps('news', { apps: [] })
    expect(calls.filter((call) => !routeFor(listed, call)?.role)).toEqual([])
    expect(calls).toHaveLength(3)
  })
})
