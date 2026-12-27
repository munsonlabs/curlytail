import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { aiStudio } from '@curlytail/ai/studio'
import { mountStudio, serve } from './studioApp'

const LOCAL = 'http://127.0.0.1:4317'
const OTHER = 'http://127.0.0.1:4318'

// The connection is kept in this browser, read as the module loads: none is left for the next file's.
let unmount: (() => void) | undefined
afterEach(() => {
  unmount?.()
  vi.unstubAllGlobals()
  localStorage.clear()
})

// A Curlytail AI at each address `tokens` names, answering its ping only with that token, beside the studio's server
// `serve` stubbed; each ping, as its address and the token it brought.
function serveAis(tokens: Record<string, string>) {
  const pinged: string[] = []
  const studio = globalThis.fetch
  vi.stubGlobal('fetch', async (url: string | URL, init: RequestInit = {}) => {
    const { origin } = new URL(String(url), location.origin)
    if (tokens[origin] === undefined) return studio(url, init)
    const brought = new Headers(init.headers).get('authorization')
    pinged.push(`${origin} ${brought}`)
    return brought === `Bearer ${tokens[origin]}` ? Response.json({ ok: true }) : Response.json({ error: 'Wrong or missing token' }, { status: 401 })
  })
  return pinged
}

describe('the Curlytail AI beside a studio on this machine, in a browser', () => {
  it('is connected to with nothing pasted, and again with the new token it has the next run', async () => {
    serve()
    const tokens = { [LOCAL]: 'the-first-run-token-for-the-test' }
    const pinged = serveAis(tokens)
    unmount = mountStudio('/settings', [], aiStudio({ localAi: { url: LOCAL, token: tokens[LOCAL] } }))
    await expect.element(page.getByText('In use')).toBeVisible()
    await expect.element(page.getByText(LOCAL)).toBeVisible()
    unmount()

    tokens[LOCAL] = 'the-second-run-token-for-the-test'
    unmount = mountStudio('/settings', [], aiStudio({ localAi: { url: LOCAL, token: tokens[LOCAL] } }))
    await expect.poll(() => pinged).toContain(`${LOCAL} Bearer the-second-run-token-for-the-test`)
    await expect.element(page.getByText('In use')).toBeVisible()
    await page.getByRole('button', { name: 'Disconnect' }).click()
  })

  it('leaves another AI this browser connected to as it is', async () => {
    serve()
    const pinged = serveAis({ [LOCAL]: 'the-local-token-for-the-test', [OTHER]: 'the-other-token-for-the-test' })
    unmount = mountStudio('/settings', [], aiStudio())
    await page.getByLabelText('Address').fill(OTHER)
    await page.getByLabelText('Token').fill('the-other-token-for-the-test')
    await page.getByRole('button', { name: 'Connect' }).click()
    await expect.element(page.getByText(OTHER)).toBeVisible()
    unmount()

    unmount = mountStudio('/settings', [], aiStudio({ localAi: { url: LOCAL, token: 'the-local-token-for-the-test' } }))
    await expect.element(page.getByText(OTHER)).toBeVisible()
    expect(pinged.filter((ping) => ping.startsWith(LOCAL))).toEqual([])
  })
})
