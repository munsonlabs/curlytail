import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { defineComponent, h } from 'vue'
import { defineModule, useHost } from '@curlytail/editor/host'
import { BaseButton } from '@curlytail/pegboard'
import { card, kit, mountStudio, serve } from './studioApp'

const stories = { id: 'stories', kit, samples: [{ id: 'one' }], widgets: [card] }

let unmount = () => {}
afterEach(() => {
  unmount()
  vi.unstubAllGlobals()
})

describe('the studio’s settings, in a browser', () => {
  it('draws each module’s settings part as a section, saved under the module’s name', async () => {
    serve()
    const NotesSettings = defineComponent({
      props: ['name'],
      setup(props: { name: string }) {
        const { settings } = useHost()
        return () => h(BaseButton, { label: 'Keep notes red', onClick: () => settings.savePart(props.name, { colour: 'red' }) })
      },
    })
    const notes = defineModule({ name: 'notes', settings: async () => NotesSettings })
    unmount = mountStudio('/settings', { modules: [notes], app: stories })
    await page.getByRole('button', { name: 'Keep notes red' }).click()
    await expect.poll(async () => (await (await fetch('/api/settings')).json()).settings.notes).toEqual({ colour: 'red' })
  })

  it('deletes a library from its card with Undo on the toast, and lists it under Settings with Restore', async () => {
    const libraries = serve()
    unmount = mountStudio('/', { app: stories })
    await page.getByRole('button', { name: 'More for News' }).click()
    await page.getByRole('menuitem', { name: 'Delete' }).click()
    await page.getByRole('button', { name: 'More for News' }).click()
    await page.getByRole('menuitem', { name: 'Delete it?' }).click()
    await expect.element(page.getByText('Deleted News').first()).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Undo' }).first()).toBeVisible()
    expect(libraries).toEqual([])
    unmount()
    unmount = mountStudio('/settings', { app: stories })
    await page.getByRole('button', { name: 'Restore' }).click()
    await expect.element(page.getByText('News is back').first()).toBeVisible()
    expect(libraries.map((library) => library.id)).toEqual(['news'])
  })

  it('lists every route the server answers and each module’s, each with a request to copy', async () => {
    serve()
    const notes = defineModule({
      name: 'notes',
      routes: [
        { id: 'notes', title: 'Notes', about: 'A library’s notes.', routes: [{ method: 'GET', path: '/api/notes/:library', does: 'Its notes.' }] },
      ],
    })
    unmount = mountStudio('/settings/api', { modules: [notes], app: stories })
    await expect.element(page.getByRole('heading', { name: 'Libraries' })).toBeVisible()
    await expect
      .element(page.getByRole('navigation', { name: 'Curlytail' }).getByRole('link', { name: 'Settings' }))
      .toHaveAttribute('aria-current', 'page')
    await expect.element(page.getByRole('heading', { name: 'Notes' })).toBeVisible()
    await page
      .getByRole('row', { name: /\/api\/notes\/:library/ })
      .getByRole('button')
      .click()
    await expect.element(page.getByText(`curl -H "Authorization: Bearer $CURLYTAIL_TOKEN" "${location.origin}/api/notes/news"`)).toBeVisible()
  })

  it('says why a logo too large was refused, in the server’s words', async () => {
    serve()
    unmount = mountStudio('/settings', { app: stories })
    await page.getByLabelText('Logo').fill(`<svg>${' '.repeat(50_001)}</svg>`)
    await page.getByRole('button', { name: 'Save' }).first().click()
    await expect.element(page.getByText('The logo is over 50 KB.').first()).toBeVisible()
  })

  it('recolours the studio’s chrome with its accent, a shade of it that reads in light and dark', async () => {
    serve(undefined, { branding: { accent: '#10ab96' } })
    unmount = mountStudio('/', { app: stories })
    const accent = () => getComputedStyle(document.querySelector('.editor-app')!).getPropertyValue('--editor-primary')
    // Too light for words on white, it's drawn darker in light; on black it reads as it is.
    await expect.poll(accent).toMatch(/^light-dark\(#[0-9a-f]{6}, #10ab96\)$/)
    expect(accent()).not.toContain('(#10ab96,')
  })
})
