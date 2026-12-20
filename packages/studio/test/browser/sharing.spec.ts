import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import type { Role } from '@curlytail/sdk/api'
import { card, kit, mountStudio, scores, serve } from './studioApp'

const stories = { id: 'stories', kit, samples: [{ id: 'one' }], widgets: [card, scores] }

function sharedAs(role: Role) {
  const [news] = serve(
    [
      {
        id: 'news',
        name: 'News',
        createdAt: '2026-01-01T00:00:00.000Z',
        drafts: [card],
        role,
        access: { shares: [{ who: 'kit@example.com', role }] },
      },
    ],
    {},
    { person: 'kit@example.com', role: 'editor', admin: false, roles: true },
  )
  return news!
}

let unmount = () => {}
afterEach(() => {
  unmount()
  vi.unstubAllGlobals()
})

describe('sharing a library, in a browser', () => {
  it('lets its publisher share it with someone at a role, with everyone, and stop sharing it', async () => {
    const news = sharedAs('publisher')
    unmount = mountStudio('/libraries/news/settings', { app: stories })
    const sharedWith = page.getByRole('list', { name: 'Shared with' })
    await expect.element(sharedWith.getByText('kit@example.com')).toBeVisible()

    await userEvent.type(page.getByLabelText('Share with'), 'Sam@Example.com')
    await page.getByRole('button', { name: 'Share', exact: true }).click()
    await expect.element(sharedWith.getByText('sam@example.com')).toBeVisible()
    expect(news.access?.shares).toEqual([
      { who: 'kit@example.com', role: 'publisher' },
      { who: 'sam@example.com', role: 'editor' },
    ])

    await page.getByRole('switch', { name: 'Everyone in the studio' }).click()
    await expect.poll(() => news.access?.everyone).toBe(true)

    await page.getByRole('button', { name: 'Stop sharing with sam@example.com' }).click()
    await expect.element(sharedWith.getByText('sam@example.com')).not.toBeInTheDocument()
    expect(news.access?.shares).toEqual([{ who: 'kit@example.com', role: 'publisher' }])
  })

  it('keeps what was typed when the server refuses the share, so it can be put right', async () => {
    const news = sharedAs('publisher')
    unmount = mountStudio('/libraries/news/settings', { app: stories })
    const field = page.getByLabelText('Share with')
    await userEvent.type(field, 'sam at example')
    await page.getByRole('button', { name: 'Share', exact: true }).click()
    await expect.element(page.getByText('The sharing wasn’t saved')).toBeVisible()
    await expect.element(field).toHaveValue('sam at example')
    expect(news.access?.shares).toEqual([{ who: 'kit@example.com', role: 'publisher' }])
  })

  it('shows its Settings tab to its publishers, and no Sharing to an editor', async () => {
    sharedAs('editor')
    unmount = mountStudio('/libraries/news', { app: stories })
    await expect.element(page.getByRole('heading', { name: 'News', level: 1 })).toBeVisible()
    expect(
      page
        .getByRole('link', { name: 'Settings' })
        .elements()
        .some((link) => link.getAttribute('href')?.includes('/libraries/news/')),
    ).toBe(false)
    unmount()
    unmount = mountStudio('/libraries/news/settings', { app: stories })
    await expect.element(page.getByRole('heading', { name: 'Settings', level: 1 })).toBeVisible()
    expect(page.getByText('Sharing').query()).toBeNull()
  })
})
