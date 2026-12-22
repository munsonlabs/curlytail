import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { type StandInIssuer, standInIssuer } from '@curlytail/sdk/oidc/standin'
import { createHost, signIn } from '@curlytail/studio'
import type { Session } from '@curlytail/studio'

const API = 'https://api.example.com'
const STUDIO = `${location.origin}/`

let issuer: StandInIssuer
let sentTo: string[]

beforeEach(async () => {
  issuer = await standInIssuer()
  sentTo = []
  sessionStorage.clear()
  localStorage.clear()
  history.replaceState(null, '', '/libraries/news?tab=look')
  vi.stubGlobal('fetch', issuer.fetch)
})

afterEach(() => vi.unstubAllGlobals())

const options = { issuer: 'https://issuer.example.com', clientId: 'studio', audience: API }
const navigate = (address: string) => void sentTo.push(address)

// Started as the page opens; it answers only once someone's signed in, the page sent to the provider until then.
function startSignIn(more = {}) {
  let session: Session | undefined
  void signIn({ ...options, ...more }, { navigate }).then((signedIn) => (session = signedIn.session))
  return () => session
}

// The provider signs them in, and sends the browser back to the studio's address, as a page opening again.
async function backFromProvider(claims: Record<string, unknown>, expiresIn?: number) {
  await expect.poll(() => sentTo.length).toBe(1)
  history.replaceState(null, '', issuer.approve(sentTo.pop()!, claims, { expiresIn }))
  const session = startSignIn({ renewBefore: expiresIn ? expiresIn - 1 : undefined })
  await expect.poll(session).toBeDefined()
  return session
}

describe('signing in to the studio with an OIDC provider', () => {
  it('sends the page to the provider with PKCE and the audience, and back to where it was, signed in', async () => {
    startSignIn()
    await expect.poll(() => sentTo.length).toBe(1)
    const asked = new URL(sentTo[0]!)
    expect(asked.origin + asked.pathname).toBe('https://issuer.example.com/authorize')
    expect(Object.fromEntries(asked.searchParams)).toMatchObject({
      client_id: 'studio',
      redirect_uri: STUDIO,
      response_type: 'code',
      code_challenge_method: 'S256',
      resource: API,
    })
    const session = (await backFromProvider({ sub: 'provider-id', email: 'sam@example.com' }))()!
    expect(location.pathname + location.search).toBe('/libraries/news?tab=look')
    expect(session.person()).toBe('sam@example.com')
    expect(session.headers().Authorization).toMatch(/^Bearer [\w-]+\.[\w-]+\.[\w-]+$/)
  })

  it('sends the token with each request the studio’s client makes', async () => {
    startSignIn()
    const session = (await backFromProvider({ email: 'sam@example.com' }))()!
    const sentHeaders: Record<string, string>[] = []
    vi.stubGlobal('fetch', async (_address: string, init: RequestInit) => {
      sentHeaders.push(init.headers as Record<string, string>)
      return Response.json({ settings: {} })
    })
    await createHost({ server: 'https://studio.example.com', session }).client.settings()
    expect(sentHeaders[0]).toMatchObject(session.headers())
  })

  it('keeps who’s signed in for the tab, so the page opening again isn’t sent away', async () => {
    startSignIn()
    await backFromProvider({ email: 'sam@example.com' })
    const again = startSignIn()
    await expect.poll(again).toBeDefined()
    expect(sentTo).toEqual([])
  })

  it('renews the token before it runs out', async () => {
    startSignIn()
    const session = (await backFromProvider({ email: 'sam@example.com' }, 62))()!
    const first = session.headers().Authorization
    await expect.poll(() => session.headers().Authorization, { timeout: 8000 }).not.toBe(first)
    expect(issuer.asked.filter((asked) => asked === 'POST /token')).toHaveLength(2)
  })

  it('signs in again when the server answers 401', async () => {
    startSignIn()
    const session = (await backFromProvider({ email: 'sam@example.com' }))()!
    vi.stubGlobal('fetch', async (address: string, init: RequestInit) =>
      address.startsWith('https://issuer.example.com') ? issuer.fetch(address, init) : Response.json({ error: 'Signed out.' }, { status: 401 }),
    )
    await expect(createHost({ server: 'https://studio.example.com', session }).client.settings()).rejects.toMatchObject({ status: 401 })
    await expect.poll(() => sentTo.length).toBe(1)
    expect(sentTo[0]).toContain('https://issuer.example.com/authorize')
  })

  it('signs out at the provider too', async () => {
    startSignIn()
    const session = (await backFromProvider({ email: 'sam@example.com' }))()!
    void session.signOut()
    await expect.poll(() => sentTo.length).toBe(1)
    expect(sentTo[0]).toMatch(/^https:\/\/issuer\.example\.com\/logout\?id_token_hint=/)
    expect(sessionStorage.length).toBe(0)
  })

  it('says why the provider refused, and never sends the page back to be refused again', async () => {
    startSignIn()
    await expect.poll(() => sentTo.length).toBe(1)
    const state = new URL(sentTo.pop()!).searchParams.get('state')!
    history.replaceState(null, '', `/?error=access_denied&error_description=Not+one+of+this+app%E2%80%99s+people&state=${state}`)
    const signedIn = await signIn(options, { navigate })
    expect(signedIn.problem).toBe('Signing in didn’t work: Not one of this app’s people')
    expect(sentTo).toEqual([])
    expect(location.pathname + location.search).toBe('/libraries/news?tab=look')
  })

  it('throws for a sign-in with no issuer or client', async () => {
    await expect(signIn({ ...options, clientId: '' })).rejects.toThrow('[curlytail] signIn needs')
  })
})
