// @vitest-environment node
import { describe, expect, it } from 'vite-plus/test'
import { devStudioJson, serveDevStudioJson } from '../devStudioJson'

// The middleware asked for `path`: what it sent, or that it passed the request on.
function ask(path: string, env: Record<string, string> = {}) {
  const headers: Record<string, string> = {}
  let sent = ''
  let passedOn = false
  const res = { setHeader: (name: string, value: string) => void (headers[name] = value), end: (body: string) => void (sent = body) }
  serveDevStudioJson(env)({ url: path } as never, res as never, () => void (passedOn = true))
  return { headers, body: sent && JSON.parse(sent), passedOn }
}

describe('the studio’s config on this machine', () => {
  it('names the API on this machine, and nobody to sign in with', () => {
    expect(ask('/studio.json')).toEqual({
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache' },
      body: { api: 'http://localhost:5198' },
      passedOn: false,
    })
  })

  it('names the API it’s told, as the loop test does, and the provider dev:example and dev:oidc give it', () => {
    const env = {
      STUDIO_API: 'http://localhost:6123',
      STUDIO_OIDC_ISSUER: 'http://localhost:8089/curlytail',
      STUDIO_OIDC_CLIENT_ID: 'curlytail-studio',
      STUDIO_OIDC_AUDIENCE: 'http://localhost:6123/api',
    }
    expect(devStudioJson(env)).toEqual({
      api: 'http://localhost:6123',
      oidc: { issuer: 'http://localhost:8089/curlytail', clientId: 'curlytail-studio', audience: 'http://localhost:6123/api' },
    })
  })

  it('names the Curlytail AI dev:example runs beside it at its own address, apart from studio.json, and none unless told', () => {
    const env = { CURLYTAIL_AI_URL: 'http://127.0.0.1:4317', CURLYTAIL_AI_TOKEN: 'a-token-made-for-this-run-alone' }
    expect(ask('/local-ai.json', env).body).toEqual({ url: 'http://127.0.0.1:4317', token: 'a-token-made-for-this-run-alone' })
    expect(ask('/studio.json', env).body).toEqual({ api: 'http://localhost:5198' })
    expect(ask('/local-ai.json').body).toBeNull()
  })

  it('leaves every other address to the dev server', () => {
    expect(ask('/libraries/news').passedOn).toBe(true)
  })
})
