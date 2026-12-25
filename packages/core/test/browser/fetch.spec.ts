import { render } from 'vitest-browser-vue'
import { describe, expect, it } from 'vite-plus/test'
import { Widget, createKit } from '@curlytail/core'
import type { Definition } from '@curlytail/core'

const scores = (url: string): Definition => ({
  version: 2,
  id: 'scores',
  fetch: { scores: { url } },
  root: {
    id: 'root',
    type: 'Stack',
    children: [
      { id: 'waiting', type: 'Text', if: 'fetch.scores.loading', props: { text: 'Loading' } },
      { id: 'home', type: 'Text', bind: { text: 'fetch.scores.data.home' } },
      { id: 'oops', type: 'Text', if: 'fetch.scores.failed', props: { text: 'No scores' } },
    ],
  },
})

describe('a widget fetching, in a browser', () => {
  it('fetches with the browser’s own fetch when the kit has none, a data URL included', async () => {
    const screen = await render(Widget, { props: { kit: createKit(), definition: scores('data:application/json,{"home":"Leeds"}') } })
    await expect.element(screen.getByText('Leeds')).toBeVisible()
  })

  it('says it’s loading until the answer comes, then draws it, and what binds to failing when it fails', async () => {
    let answer!: (json: unknown) => void
    const fetch = () => new Promise<never>((resolve) => (answer = (json) => resolve({ ok: true, status: 200, json: async () => json } as never)))
    const loading = await render(Widget, { props: { kit: createKit({ fetch }), definition: scores('https://api.example.com/scores') } })
    await expect.element(loading.getByText('Loading')).toBeVisible()
    answer({ home: 'Leeds' })
    await expect.element(loading.getByText('Leeds')).toBeVisible()
    expect(loading.container.textContent).not.toContain('Loading')

    const failing = createKit({ fetch: async () => ({ ok: false, status: 503, json: async () => ({}) }) })
    const failed = await render(Widget, { props: { kit: failing, definition: scores('https://api.example.com/down') } })
    await expect.element(failed.getByText('No scores')).toBeVisible()
  })

  it('keeps its size as the answer lands, what reads it drawn in its own shape while it’s out', async () => {
    let answer!: (json: unknown) => void
    const fetch = () => new Promise<never>((resolve) => (answer = (json) => resolve({ ok: true, status: 200, json: async () => json } as never)))
    const story: Definition = {
      version: 2,
      id: 'story',
      fetch: { story: { url: 'https://api.example.com/story' } },
      root: {
        id: 'root',
        type: 'Stack',
        props: { gap: '8px' },
        children: [
          { id: 'headline', type: 'Text', props: { variant: 'title' }, bind: { text: 'fetch.story.data.headline' } },
          { id: 'picture', type: 'Image', bind: { src: 'fetch.story.data.picture' } },
          { id: 'by', type: 'Text', props: { variant: 'caption', prefix: 'By ' }, bind: { text: 'fetch.story.data.by' } },
        ],
      },
    }
    const screen = await render(Widget, { props: { kit: createKit({ fetch }), definition: story } })
    const root = () => screen.container.querySelector<HTMLElement>('.w-root')!
    await expect.poll(() => root().querySelectorAll('.w-skeleton').length).toBe(3)
    const waiting = root().getBoundingClientRect().height
    answer({ headline: 'Ferry back on time', picture: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=', by: 'Desk' })
    await expect.element(screen.getByText('Ferry back on time')).toBeVisible()
    expect([root().querySelectorAll('.w-skeleton').length, root().getBoundingClientRect().height]).toEqual([0, waiting])
  })
})
