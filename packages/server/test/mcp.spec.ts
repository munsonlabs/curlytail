// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vite-plus/test'
import { type StandInIssuer, standInIssuer } from '@curlytail/sdk/oidc/standin'
import { type ServerModule, createHandler, memoryStorage, oidc } from '../src/index'

const API = 'https://api.example.com'

let issuer: StandInIssuer
beforeEach(async () => {
  issuer = await standInIssuer()
})

// A module whose one tool says who called it, at what role, and for which library; `made` counts each time it's made.
let made = 0
const whoami: ServerModule = {
  name: 'whoami',
  mcp: {
    instructions: 'Ask whoami.',
    tools: (context) => {
      made++
      return [
        {
          name: 'whoami',
          description: 'Who called, and at what role.',
          inputSchema: { type: 'object', properties: {} },
          run: () => `${context.person} at ${context.role} in ${context.params.library ?? 'the studio'}`,
        },
      ]
    },
  },
}

function api() {
  const handler = createHandler({ auth: oidc({ issuer: issuer.issuer, audience: API, fetch: issuer.fetch }), modules: [whoami] })
  const storage = memoryStorage()
  return async (path: string, init: RequestInit = {}) => (await handler.fetch(new Request(`${API}${path}`, init), { storage }))!
}

const rpc = (token: string, body: unknown) => ({
  method: 'POST',
  headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
  body: JSON.stringify(body),
})

describe('an agent connecting over MCP', () => {
  it('is told where to sign in when it has no token: the 401 points to the provider, for the very address it asked', async () => {
    const ask = api()
    for (const path of ['/mcp', '/mcp/news']) {
      const refused = await ask(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })
      const metadata = `${API}/.well-known/oauth-protected-resource${path}`
      expect([refused.status, refused.headers.get('www-authenticate')]).toEqual([
        401,
        `Bearer realm="Curlytail studio", resource_metadata="${metadata}"`,
      ])
      expect(await (await ask(metadata.slice(API.length))).json()).toEqual({
        resource: `${API}${path}`,
        authorization_servers: [issuer.issuer],
        bearer_methods_supported: ['header'],
        resource_name: 'Curlytail studio',
      })
    }
    expect(await (await ask('/.well-known/oauth-protected-resource')).json()).toMatchObject({ resource: API })
  })

  it('lists and calls each module’s tools as the person its token names, a library’s at /mcp/<library>, made only for that', async () => {
    made = 0
    const ask = api()
    const token = await issuer.sign({ aud: API, email: 'sam@example.com', email_verified: true })
    const started = await (
      await ask('/mcp', rpc(token, { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18' } }))
    ).json()
    expect(started).toMatchObject({ id: 1, result: { protocolVersion: '2025-06-18', instructions: 'Ask whoami.', capabilities: { tools: {} } } })
    expect(made).toBe(0)
    const listed = await (await ask('/mcp', rpc(token, { jsonrpc: '2.0', id: 2, method: 'tools/list' }))).json()
    expect(listed.result.tools.map((tool: { name: string }) => tool.name)).toEqual(['whoami'])
    const called = await ask('/mcp', rpc(token, { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'whoami' } }))
    expect((await called.json()).result.content[0].text).toBe('sam@example.com at publisher in the studio')
    const notified = await ask('/mcp', rpc(token, { jsonrpc: '2.0', method: 'notifications/initialized' }))
    expect(notified.status).toBe(202)
    expect((await ask('/mcp', { method: 'GET', headers: { authorization: `Bearer ${token}` } })).status).toBe(405)
  })

  it('connects to a library only by its id, as every library route does: a name that isn’t one is a 404, its tools never made', async () => {
    made = 0
    const ask = api()
    const token = await issuer.sign({ aud: API, email: 'sam@example.com', email_verified: true })
    const send = (path: string) => ask(path, rpc(token, { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'whoami' } }))
    await ask('/api/libraries', rpc(token, { id: 'news', name: 'News' }))
    expect((await (await send('/mcp/news')).json()).result.content[0].text).toBe('sam@example.com at publisher in news')
    for (const path of ['/mcp/ghost', '/mcp/news%2Fparts%2Fweb']) {
      const refused = await send(path)
      expect([refused.status, await refused.json()]).toEqual([404, { error: expect.stringMatching(/^No library ".+" here\.$/) }])
    }
    expect(made).toBe(1)
  })
})
