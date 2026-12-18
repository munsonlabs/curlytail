// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { bytesAsBase64, createClient } from '@curlytail/sdk/client'
import { run } from '@curlytail/sdk/command'
import { basicAuth, bearerToken, createHandler } from '../src/index'
import { memoryStorage } from './memoryStorage'

// Made up for the test: each studio locked with one of its own, so neither works for the other.
const FROM_TOKEN = crypto.randomUUID()
const TO_PASSWORD = crypto.randomUUID()
const ENV = { CURLYTAIL_FROM_TOKEN: FROM_TOKEN, CURLYTAIL_TO_PASSWORD: TO_PASSWORD }
const FROM = 'https://old.example.com'
const TO = 'https://new.example.com'

const PNG = bytesAsBase64(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3]))
const WOFF2 = bytesAsBase64(new Uint8Array([0x77, 0x4f, 0x46, 0x32, 4, 5, 6]))

afterEach(() => vi.unstubAllGlobals())

// Two studios on one `fetch`, each answering its own address.
function twoStudios() {
  const studios = {
    [FROM]: { handler: createHandler({ auth: bearerToken(FROM_TOKEN) }), storage: memoryStorage() },
    [TO]: { handler: createHandler({ auth: basicAuth(TO_PASSWORD) }), storage: memoryStorage() },
  }
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    const request = new Request(url, init)
    const { handler, storage } = studios[new URL(url).origin as keyof typeof studios]
    return (await handler.fetch(request, { storage }))!
  })
  return {
    from: createClient({ base: FROM, headers: { Authorization: `Bearer ${FROM_TOKEN}` } }),
    to: createClient({ base: TO, headers: { Authorization: `Basic ${btoa(`me:${TO_PASSWORD}`)}` } }),
  }
}

async function importing(env: Record<string, string> = ENV) {
  const said: string[] = []
  const exitCode = await run(['import', FROM, TO], { env, out: (line) => said.push(line), err: (line) => said.push(line) })
  return { exitCode, said }
}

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

  it('logs into each studio only with its own variables, and stops in a sentence when one refuses', async () => {
    twoStudios()
    const { exitCode, said } = await importing({ CURLYTAIL_FROM_TOKEN: FROM_TOKEN, CURLYTAIL_PASSWORD: TO_PASSWORD })
    expect(exitCode).toBe(1)
    expect(said).toEqual([expect.stringMatching(/^Stopped: /)])
    expect((await importing({ ...ENV, CURLYTAIL_TO_TOKEN: FROM_TOKEN })).said).toEqual([
      'Set CURLYTAIL_TO_TOKEN or CURLYTAIL_TO_PASSWORD, not both: a studio is locked with one.',
    ])
    const mistyped = await run(['import', FROM], { env: ENV, out: () => {}, err: () => {} })
    expect(mistyped).toBe(1)
  })
})
