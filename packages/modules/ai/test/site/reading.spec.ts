// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { pageCss, readSite } from '../../src/site'
import { loadInBrowser, lookAtSite } from '../../src/site/browser/headless'

// The browser and the address check are the machine's: here the browser sees what each test says, and every
// address is public.
vi.mock('../../src/site/browser/headless', () => ({ lookAtSite: vi.fn(), loadInBrowser: vi.fn() }))
vi.mock('../../src/site/public/address', () => ({ assertPublic: async () => {} }))

const SITE = 'https://news.test/'
const seenInBrowser = {
  url: SITE,
  outline: '<main><h2 style="font-weight:700">Lead</h2></main>',
  shots: [{ mediaType: 'image/jpeg' as const, data: 'wide' }],
}
const loadedInBrowser = {
  page: { url: new URL(SITE), text: '<style>h2{color:#e84f1c}</style><main><h2>Lead</h2></main>' },
  sheets: [{ url: new URL('https://cdn.news.test/site.css'), text: '@font-face{font-family:Serif;src:url(serif.woff2)}' }],
}

/** A site that answers a plain request with `status`, and its page with a stylesheet when it's 200. */
function answering(status: number) {
  vi.stubGlobal('fetch', async () =>
    status === 200 ? new Response('<style>h2{color:#174acf}</style><main><h2>Lead</h2></main>') : new Response('', { status }),
  )
}

beforeEach(() => {
  vi.mocked(lookAtSite).mockResolvedValue(seenInBrowser)
  vi.mocked(loadInBrowser).mockResolvedValue(loadedInBrowser)
})
afterEach(() => vi.unstubAllGlobals())

describe('pageCss', () => {
  it('reads a page and its CSS with a plain request, without a browser', async () => {
    answering(200)
    const { css } = await pageCss(SITE)
    expect(css).toContain('#174acf')
    expect(loadInBrowser).not.toHaveBeenCalled()
  })

  it('reads a site that turns away a plain request as a browser loads it: its styles, its stylesheets and their fonts', async () => {
    answering(403)
    const { page, css, fonts } = await pageCss(SITE)
    expect(page.url.href).toBe(SITE)
    expect(css).toContain('#e84f1c')
    expect(fonts[0]).toMatchObject({ family: 'Serif', url: 'https://cdn.news.test/serif.woff2' })
  })

  it('says why when neither a plain request nor a browser could read it', async () => {
    answering(403)
    vi.mocked(loadInBrowser).mockResolvedValue(undefined)
    await expect(pageCss(SITE)).rejects.toThrow('https://news.test/ answered 403')
  })
})

describe('readSite', () => {
  it('reads a site as the browser drew it, with what its CSS says of its look', async () => {
    answering(200)
    const site = await readSite(SITE)
    expect(site).toMatchObject({ url: SITE, outline: seenInBrowser.outline, drawn: true, shots: seenInBrowser.shots })
    expect(site.look?.colours[0]).toEqual(['#174acf', 1])
  })

  it('reads a site that turns away a plain request as the browser drew it, its CSS as the browser loaded it', async () => {
    answering(403)
    const site = await readSite(SITE)
    expect(site).toMatchObject({ url: SITE, outline: seenInBrowser.outline, drawn: true, shots: seenInBrowser.shots })
    expect(site.look?.colours[0]).toEqual(['#e84f1c', 1])
  })

  it('reads it as the browser drew it with no CSS summed up, when only the pictures and outline came through', async () => {
    answering(403)
    vi.mocked(loadInBrowser).mockResolvedValue(undefined)
    expect(await readSite(SITE)).toEqual({ url: SITE, outline: seenInBrowser.outline, drawn: true, look: null, shots: seenInBrowser.shots })
  })

  it('says why when neither a plain request nor the browser could read it', async () => {
    answering(403)
    vi.mocked(lookAtSite).mockResolvedValue(undefined)
    vi.mocked(loadInBrowser).mockResolvedValue(undefined)
    await expect(readSite(SITE)).rejects.toThrow('https://news.test/ answered 403')
  })
})
