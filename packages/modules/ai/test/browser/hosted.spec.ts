import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import type { Definition } from '@curlytail/core'
import { mountStudio, serve } from './studioApp'

let unmount: (() => void) | undefined
afterEach(() => {
  unmount?.()
  vi.unstubAllGlobals()
})

const quote = (): Definition => ({
  version: 2,
  id: 'quote',
  name: 'Quote',
  match: [{ path: 'type', op: 'equals', value: 'quote' }],
  root: { id: 'root', type: 'Text', props: { text: 'Words matter' } },
})

const inFiveHours = () => new Date(Date.now() + 5 * 3_600_000).toISOString()

describe('the AI answered by the studio’s API itself, in a browser', () => {
  it('asks the API, with nothing running on anyone’s machine, when its server runs no AI and no other is connected', async () => {
    const widgets = vi.fn(() => ({ widgets: [quote()], samples: [{ id: 'q1', type: 'quote', title: 'Words matter' }], note: 'A quote card.' }))
    const news = serve({ '/api/ai/hosted': () => ({ hosted: true, today: { used: 0, resetsAt: inFiveHours() } }), '/api/ai/widgets': widgets })
    unmount = mountStudio('/libraries/news')
    await page.getByRole('textbox', { name: 'What to ask for' }).fill('A quote card')
    await page.getByRole('button', { name: /^Generate/ }).click()
    await expect.element(page.getByText('A quote card.')).toBeVisible()
    expect(news.asked).toContain('/api/ai/widgets')
  })

  it('says in Settings → AI that it’s hosted, with today’s use against the limit', async () => {
    serve({ '/api/ai/hosted': () => ({ hosted: true, today: { used: 12_345, limit: 500_000, resetsAt: inFiveHours() } }) })
    unmount = mountStudio('/settings')
    await expect.element(page.getByText('Hosted')).toBeVisible()
    await expect.element(page.getByText(/Today: 12,345 of 500,000 tokens\. It resets at midnight UTC, in 5h\./)).toBeVisible()
  })

  it('says in Settings → AI when AI_DAILY_LIMIT is set wrong, as every call is refused until it’s put right', async () => {
    const problem = 'AI_DAILY_LIMIT is "500k": it’s a whole number of tokens above 0.'
    serve({ '/api/ai/hosted': () => ({ hosted: true, today: { used: 0, problem, resetsAt: inFiveHours() } }) })
    unmount = mountStudio('/settings')
    await expect.element(page.getByText(problem, { exact: false })).toBeVisible()
  })

  it('says its server runs no AI when its API holds no key either', async () => {
    serve({ '/api/ai/hosted': () => ({ hosted: false }) })
    unmount = mountStudio('/settings')
    await expect.element(page.getByText('Its server runs no AI: connect one on your machine.')).toBeVisible()
  })
})
