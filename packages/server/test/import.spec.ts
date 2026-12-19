// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { bytesAsBase64, createClient } from '@curlytail/sdk/client'
import { run } from '@curlytail/sdk/command'
import { standInIssuer } from '@munsonlabs/tokengate/standin'
import { createHandler, oidc } from '../src/index'
import { tokenLock } from './tokenLock'
import { memoryStorage } from './memoryStorage'

// Made up for the test: each studio locked with one of its own, so neither works for the other.
const FROM_TOKEN = crypto.randomUUID()
const TO_TOKEN = crypto.randomUUID()
const ENV = { CURLYTAIL_FROM_TOKEN: FROM_TOKEN, CURLYTAIL_TO_TOKEN: TO_TOKEN }
const FROM = 'https://old.example.com'
const TO = 'https://new.example.com'
const STUDIOS = { from: { address: FROM, token: FROM_TOKEN }, to: { address: TO, token: TO_TOKEN } }

afterEach(() => vi.unstubAllGlobals())

const importing = (env: Record<string, string> = ENV) => said((say) => run(['import', FROM, TO], { env, out: say, err: say }))

describe('curlytail import', () => {
  it('copies every library to the new studio, with who it’s shared with, its drafts, look, webviews, images and fonts', async () => {
    const { from, to } = twoStudios(STUDIOS)
    await from.createLibrary('news', 'News')
    await from.saveDrafts('news', [{ version: 2, id: 'card', root: { id: 'root', type: 'Text' } }])
    await from.saveLayouts('news', [{ version: 1, id: 'home', sections: [] }])
    await from.saveTheme('news', { '--w-accent': '#07866b' })
    await from.saveThemeTemplate('news', { base: { '--w-accent': '#07866b' } })
    await from.saveIcons('news', { base: 'lucide' })
    await from.saveSamples('news', { list: [{ title: 'Rain' }] })
    await from.saveDrafts('news.player', [{ version: 2, id: 'clip', root: { id: 'root', type: 'Text' } }])
    const [logo] = await from.addImage('news', { name: 'Logo Big.png', data: PNG })
    await from.addFont('news', { name: 'Serif-Bold.woff2', data: WOFF2 })
    await from.saveSharing('news', { shares: [{ who: 'ed@example.com', role: 'publisher' }] })
    await from.createLibrary('sport')

    const { exitCode, said } = await importing()
    expect(exitCode).toBe(0)
    expect(said).toEqual([
      'news: drafts, layouts, look, look template, icons, samples, images, fonts, and its player',
      'sport: nothing kept',
      expect.stringMatching(/^Copied 2 libraries\. Releases, .* aren't copied/),
    ])
    expect((await to.libraries()).map(({ id, name }) => [id, name])).toEqual([
      ['news', 'News'],
      ['sport', 'sport'],
    ])
    expect(await to.drafts('news')).toEqual(await from.drafts('news'))
    expect(await to.layouts('news')).toEqual(await from.layouts('news'))
    expect(await to.theme('news')).toEqual({ '--w-accent': '#07866b' })
    expect(await to.themeTemplate('news')).toEqual({ base: { '--w-accent': '#07866b' } })
    expect(await to.icons('news')).toEqual({ base: 'lucide' })
    expect(await to.samples('news')).toEqual({ list: [{ title: 'Rain' }] })
    expect(await to.drafts('news.player')).toEqual(await from.drafts('news.player'))
    // The same bytes are the same file: a widget's address of it finds it in the new studio too.
    expect(await to.images('news')).toEqual([logo])
    expect(await to.fonts('news')).toEqual(await from.fonts('news'))
    expect(await to.sharing('news')).toEqual({ shares: [{ who: 'ed@example.com', role: 'publisher' }] })
  })

  it('leaves a library the new studio has already as it is', async () => {
    const { from, to } = twoStudios(STUDIOS)
    await from.createLibrary('news')
    await from.saveDrafts('news', [{ version: 2, id: 'old', root: { id: 'root', type: 'Text' } }])
    await to.createLibrary('news', 'Ours')
    const { said } = await importing()
    expect(said[0]).toBe('news: the new studio has it already, left as it is')
    expect(said[1]).toMatch(/^Copied 0 libraries, and left 1 library the new studio had\./)
    expect(await to.drafts('news')).toEqual([])
  })

  it("leaves a library in the new studio's trash as it is, copying the rest", async () => {
    const { from, to } = twoStudios(STUDIOS)
    await from.createLibrary('art')
    await from.createLibrary('news')
    await to.createLibrary('news')
    await to.removeLibrary('news')
    const { exitCode, said } = await importing()
    expect(exitCode).toBe(0)
    expect(said.slice(0, 2)).toEqual(["news: in the new studio's trash, left as it is", 'art: nothing kept'])
    expect((await to.libraries()).map(({ id }) => id)).toEqual(['art'])
  })

  it('copies nothing, and says so, when the new studio makes one of them while it runs', async () => {
    const { from, to } = twoStudios(STUDIOS)
    await from.createLibrary('news')
    const studioFetch = globalThis.fetch
    let madeMeanwhile = false
    vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
      const answer = await studioFetch(url, init)
      if (url === `${TO}/api/libraries` && init?.method === 'GET' && !madeMeanwhile) {
        madeMeanwhile = true
        await to.createLibrary('news', 'Ours')
      }
      return answer
    })
    expect(await importing()).toEqual({
      exitCode: 1,
      said: ['The new studio made a library being copied while this ran, so nothing was copied: run it again.'],
    })
    expect((await to.libraries()).map(({ name }) => name)).toEqual(['Ours'])
  })

  it('logs into each studio only with its own variables, and stops in a sentence when one refuses', async () => {
    twoStudios(STUDIOS)
    const refusedBy: Record<string, string>[] = [
      { CURLYTAIL_FROM_TOKEN: FROM_TOKEN, CURLYTAIL_TOKEN: TO_TOKEN },
      { ...ENV, CURLYTAIL_TO_TOKEN: FROM_TOKEN },
    ]
    for (const env of refusedBy) {
      const { exitCode, said } = await importing(env)
      expect(exitCode).toBe(1)
      expect(said).toEqual([expect.stringMatching(/^Stopped: /)])
    }
    const mistyped = await run(['import', FROM], { env: ENV, out: () => {}, err: () => {} })
    expect(mistyped).toBe(1)
  })

  it('signs into a studio as a client of its provider, by client credentials from its own variables', async () => {
    const issuer = await standInIssuer()
    const secret = crypto.randomUUID()
    issuer.client('importer', secret)
    const studios = {
      [FROM]: { handler: createHandler({ auth: oidc({ issuer: issuer.issuer, audience: FROM }) }), storage: memoryStorage() },
      [TO]: { handler: createHandler({ auth: tokenAuth(TO_TOKEN) }), storage: memoryStorage() },
    }
    vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
      if (url.startsWith(issuer.issuer)) return issuer.fetch(url, init)
      const { handler, storage } = studios[new URL(url).origin as keyof typeof studios]
      return (await handler.fetch(new Request(url, init), { storage }))!
    })
    const env = {
      CURLYTAIL_FROM_OIDC_ISSUER: issuer.issuer,
      CURLYTAIL_FROM_CLIENT_ID: 'importer',
      CURLYTAIL_FROM_CLIENT_SECRET: secret,
      CURLYTAIL_FROM_OIDC_AUDIENCE: FROM,
      CURLYTAIL_TO_TOKEN: TO_TOKEN,
    }
    expect(await importing(env)).toMatchObject({ exitCode: 0, said: [expect.stringMatching(/^Copied 0 libraries/)] })
  })
})
