import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { createKit } from '@curlytail/core'
import { copyFromTemplate, kitLook, lookOrigin } from '@curlytail/core/editing'
import type { Role } from '@curlytail/sdk/api'
import { card, kit, mountStudio, scores, serve } from './studioApp'

const stories = { id: 'stories', kit, samples: [{ id: 'one' }], widgets: [card, scores] }

const signedInAs = (role: Role) => {
  serve(
    [{ id: 'news', name: 'News', createdAt: '2026-01-01T00:00:00.000Z', drafts: [card] }],
    {},
    { person: 'kit@example.com', role, admin: false, roles: true },
  )
}

// A disabled button hears nothing: its reason is on what's round it, which a keyboard reaches.
async function reasonFor(button: ReturnType<typeof page.getByRole>) {
  await expect.element(button).toBeDisabled()
  ;(button.element().parentElement as HTMLElement).focus()
  const tooltip = page.getByRole('tooltip')
  await expect.element(tooltip).toBeVisible()
  return tooltip.element().textContent
}

let unmount = () => {}
afterEach(() => {
  unmount()
  vi.unstubAllGlobals()
})

describe('what the person signed in may do, in a browser', () => {
  it('shows a viewer no New library, saying why, and no way to edit or delete a library', async () => {
    signedInAs('viewer')
    unmount = mountStudio('/', { app: stories })
    await expect.element(page.getByRole('link', { name: 'News' })).toBeVisible()
    expect(await reasonFor(page.getByRole('button', { name: 'New library' }))).toContain(
      'Only an editor or a publisher can do this: you’re a viewer.',
    )
    await page.getByRole('button', { name: 'More for News' }).click()
    await expect.element(page.getByRole('menuitem', { name: 'Widgets' })).toBeVisible()
    expect(document.body.textContent).not.toContain('Open the editor')
    expect(page.getByRole('menuitem', { name: 'Delete' }).query()).toBeNull()
  })

  it('shows a viewer a library’s widgets but not the studio, saying why, and opens the overview in its place', async () => {
    signedInAs('viewer')
    unmount = mountStudio('/edit/news/card', { app: stories })
    await expect.element(page.getByRole('heading', { name: 'News', level: 1 })).toBeVisible()
    expect(await reasonFor(page.getByRole('link', { name: 'Open the editor' }).or(page.getByRole('button', { name: 'Open the editor' })))).toContain(
      'you’re a viewer',
    )
    await expect.element(page.getByRole('button', { name: 'New' })).toBeDisabled()
  })

  it('shows a viewer a copy the template has changed, its Update off, saying why', async () => {
    serve(
      [{ id: 'news', name: 'News', createdAt: '2026-01-01T00:00:00.000Z', drafts: [copyFromTemplate(card)] }],
      {},
      { person: 'kit@example.com', role: 'viewer', admin: false, roles: true },
    )
    const changed = { ...card, root: { ...card.root, props: { text: 'Rail strike over' } } }
    unmount = mountStudio('/libraries/news', { app: { ...stories, widgets: [changed] } })
    await expect.element(page.getByText('Template updated')).toBeVisible()
    expect(await reasonFor(page.getByRole('button', { name: 'Update', exact: true }))).toContain('you’re a viewer')
  })

  it('shows a viewer the review of an edited copy, each way to bring it up to date off, saying why', async () => {
    serve(
      [{ id: 'news', name: 'News', createdAt: '2026-01-01T00:00:00.000Z', drafts: [{ ...copyFromTemplate(card), name: 'Our card' }] }],
      {},
      { person: 'kit@example.com', role: 'viewer', admin: false, roles: true },
    )
    const changed = { ...card, root: { ...card.root, props: { text: 'Rail strike over' } } }
    unmount = mountStudio('/libraries/news', { app: { ...stories, widgets: [changed] } })
    await page.getByRole('button', { name: 'Review' }).click()
    for (const name of ['Take the template’s', 'Keep mine', 'Merge']) {
      expect(await reasonFor(page.getByRole('dialog').getByRole('button', { name }))).toContain('you’re a viewer')
      ;(document.activeElement as HTMLElement | null)?.blur()
    }
  })

  it('shows a viewer what the template has changed of the layouts and the look, updating each off, saying why', async () => {
    const front = { version: 1, id: 'front', name: 'Front', sections: [{ slots: [{ id: 'lead' }] }] }
    const before = createKit({ sources: [], themes: [{ id: 'paper', values: { accent: '#07866b' } }] })
    serve(
      [
        {
          id: 'news',
          name: 'News',
          createdAt: '2026-01-01T00:00:00.000Z',
          drafts: [card],
          layouts: [copyFromTemplate(front)],
          lookTemplate: lookOrigin(kitLook(before)),
        },
      ],
      {},
      { person: 'kit@example.com', role: 'viewer', admin: false, roles: true },
    )
    const after = createKit({ sources: [], themes: [{ id: 'paper', values: { accent: '#b42318' } }] })
    unmount = mountStudio('/libraries/news', { app: { ...stories, kit: after, layouts: [{ ...front, name: 'Front page' }] } })
    await page.getByRole('button', { name: '2 template updates' }).click()
    await expect.element(page.getByRole('menuitem', { name: /^Front/ })).toHaveAttribute('aria-disabled', 'true')
    await expect.element(page.getByRole('menuitem', { name: /^The look/ })).toHaveAttribute('aria-disabled', 'true')
    await expect.element(page.getByText('Only an editor or a publisher can do this: you’re a viewer.')).toBeVisible()
  })

  it('lets an editor change drafts but not delete, and shows the studio’s settings only to look at', async () => {
    signedInAs('editor')
    unmount = mountStudio('/', { app: stories })
    await expect.element(page.getByRole('button', { name: 'New library' })).toBeEnabled()
    await page.getByRole('button', { name: 'More for News' }).click()
    await expect.element(page.getByRole('menuitem', { name: 'Open the editor' })).toBeVisible()
    expect(page.getByRole('menuitem', { name: 'Delete' }).query()).toBeNull()
  })

  it('says why the studio’s settings are only to look at for anyone but a publisher', async () => {
    signedInAs('editor')
    unmount = mountStudio('/settings', { app: stories })
    await expect.element(page.getByText('Only a publisher can do this: you’re an editor.')).toBeVisible()
    await expect.element(page.getByRole('textbox', { name: 'Name' }).first()).toBeDisabled()
  })

  it('leaves everything on when the server says roles are off', async () => {
    serve()
    unmount = mountStudio('/', { app: stories })
    await expect.element(page.getByRole('button', { name: 'New library' })).toBeEnabled()
    await page.getByRole('button', { name: 'More for News' }).click()
    await expect.element(page.getByRole('menuitem', { name: 'Delete' })).toBeVisible()
  })
})
