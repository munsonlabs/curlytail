import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import type { Host } from '@curlytail/editor/host'
import { createClient } from '@curlytail/sdk/client'
import builds, { type BuildsAppService } from '@curlytail/builds/studio'

type LibraryApps = Parameters<BuildsAppService['setApps']>[1]

afterEach(() => vi.unstubAllGlobals())

// The module's `app` service over a server whose list of every library's apps can't be read, and whose one library's
// apps can: what's PUT is kept in `saved`.
function serviceOver(apps: LibraryApps) {
  const saved: { apps?: LibraryApps } = {}
  vi.stubGlobal('fetch', async (url: string, init: RequestInit = {}) => {
    const { pathname } = new URL(url)
    if (pathname === '/api/builds/libraries') return Response.json({ error: 'Not now.' }, { status: 500 })
    if (init.method === 'PUT') saved.apps = JSON.parse(init.body as string) as LibraryApps
    return Response.json({ apps: (saved.apps ?? apps).apps.map((app) => ({ ...app, installed: null })), edit: apps.edit })
  })
  const host = { client: createClient({ base: 'https://studio.example.com' }) } as unknown as Host
  const provided = builds.provides!(host) as { app: BuildsAppService }
  return { app: provided.app, saved }
}

describe('the studio’s app service', () => {
  it('names an address for the app a library is edited with from its apps as they are, keeping the others', async () => {
    const production = { name: 'Production', address: 'https://news.example.com' }
    const staging = { name: 'Staging', address: 'https://staging.news.example.com' }
    const { app, saved } = serviceOver({ apps: [production, staging], edit: 'Production' })
    await app.load()
    expect(app.appsOf('news')).toEqual({ apps: [] })
    await app.setAddress('news', 'https://app.example.com')
    expect(saved.apps).toEqual({ apps: [{ ...production, address: 'https://app.example.com' }, staging], edit: 'Production' })
  })
})
