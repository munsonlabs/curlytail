import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { createKit } from '@curlytail/core'
import type { Definition, LayoutDefinition } from '@curlytail/core'
import { copyFromTemplate, kitLook, lookOrigin, templateUpdate, withoutTemplate } from '@curlytail/core/editing'
import { card, hold, mountStudio, serve, undoOnToast } from './studioApp'

const then = createKit({ sources: [], themes: [{ id: 'paper', values: { accent: '#07866b' } }] })
const now = createKit({ sources: [], themes: [{ id: 'paper', values: { accent: '#b42318' } }] })

const front: LayoutDefinition = { version: 1, id: 'front', name: 'Front', sections: [{ slots: [{ id: 'lead', span: { lg: 8 } }] }] }
const frontNow: LayoutDefinition = { ...front, sections: [{ slots: [{ id: 'lead', span: { lg: 12 } }] }] }
const cardNow: Definition = { ...card, root: { ...card.root, props: { text: 'Rail strike over' } } }

function overview({ vars, layouts = [copyFromTemplate(front)] }: { vars?: Record<string, string>; layouts?: LayoutDefinition[] } = {}) {
  const libraries = serve([
    {
      id: 'news',
      name: 'News',
      createdAt: '2026-01-01T00:00:00.000Z',
      drafts: [copyFromTemplate(card)],
      layouts,
      vars,
      lookTemplate: lookOrigin(kitLook(then)),
    },
  ])
  return { libraries, app: { id: 'stories', kit: now, samples: [{ id: 'one' }], widgets: [cardNow], layouts: [frontNow] } }
}

const menuItem = (name: string) => page.getByRole('menuitem', { name })

let unmount = () => {}
afterEach(() => {
  unmount()
  vi.unstubAllGlobals()
})

describe('what the template has changed, on a library’s overview, in a browser', () => {
  it('counts every change across widgets, layouts and the look, and opens each from one place', async () => {
    const { app } = overview()
    unmount = mountStudio('/libraries/news', { app })
    await page.getByRole('button', { name: '3 template updates' }).click()
    await expect.element(menuItem('Card A widget as it was copied: update it')).toBeVisible()
    await expect.element(menuItem('Front A layout as it was copied: update it')).toBeVisible()
    await expect.element(menuItem('The look 1 token changed: update it')).toBeVisible()
  })

  it('updates a layout left as it was in a click, with Undo putting it back', async () => {
    const { libraries, app } = overview()
    unmount = mountStudio('/libraries/news', { app })
    await page.getByRole('button', { name: '3 template updates' }).click()
    await menuItem('Front A layout as it was copied: update it').click()
    await expect.poll(() => libraries[0]!.layouts).toEqual([copyFromTemplate(frontNow)])
    await expect.element(page.getByRole('button', { name: '2 template updates' })).toBeVisible()
    await undoOnToast('Updated Front to the template’s')
    await expect.poll(() => libraries[0]!.layouts).toEqual([copyFromTemplate(front)])
  })

  it('reviews an edited layout, merging its changes with the template’s', async () => {
    const edited = { ...copyFromTemplate(front), name: 'Our front' }
    const { libraries, app } = overview({ layouts: [edited] })
    unmount = mountStudio('/libraries/news', { app })
    await page.getByRole('button', { name: '3 template updates' }).click()
    await menuItem('Our front A layout you’ve edited: review it').click()
    const dialog = page.getByRole('dialog')
    await expect.element(dialog.getByText('Changed slot "lead"\'s width at lg from 8 to 12')).toBeVisible()
    await dialog.getByRole('button', { name: 'Merge' }).click()
    await expect.poll(() => libraries[0]!.layouts![0]!.name).toBe('Our front')
    expect(withoutTemplate(libraries[0]!.layouts![0]!)).toEqual({ ...frontNow, name: 'Our front' })
    expect(templateUpdate(libraries[0]!.layouts![0]!, [frontNow])).toBeUndefined()
  })

  it('takes the template’s look in a click where the library never set the token it changed', async () => {
    const { libraries, app } = overview()
    unmount = mountStudio('/libraries/news', { app })
    await page.getByRole('button', { name: '3 template updates' }).click()
    await menuItem('The look 1 token changed: update it').click()
    await expect.poll(() => libraries[0]!.lookTemplate).toEqual(lookOrigin(kitLook(now)))
    expect(libraries[0]!.vars).toBeUndefined()
  })

  it('shows a token the library set beside the template’s, and drops it where the template’s is taken', async () => {
    const { libraries, app } = overview({ vars: { '--w-accent': '#1d4ed8', '--w-radius': '2px' } })
    unmount = mountStudio('/libraries/news', { app })
    await page.getByRole('button', { name: '3 template updates' }).click()
    await menuItem('The look 1 token changed, 1 you set: review them').click()
    const dialog = page.getByRole('dialog')
    await expect.element(dialog.getByRole('button', { name: 'Update the look' })).toBeDisabled()
    await dialog.getByText('The template’s', { exact: true }).click()
    await expect.element(dialog.getByRole('radio', { name: /^The template’s/ })).toBeChecked()
    await dialog.getByRole('button', { name: 'Update the look' }).click()
    await expect.poll(() => libraries[0]!.vars).toEqual({ '--w-radius': '2px' })
    expect(libraries[0]!.lookTemplate).toEqual(lookOrigin(kitLook(now)))
  })

  it('saves nothing from the overview remembered from last time until it has read the library again', async () => {
    const { libraries, app } = overview()
    unmount = mountStudio('/libraries/news', { app })
    await expect.element(page.getByRole('button', { name: '3 template updates' })).toBeVisible()
    const tabs = page.getByRole('navigation', { name: 'News' })
    await tabs.getByRole('link', { name: 'Theme' }).click()
    await expect.element(page.getByRole('heading', { name: 'Theme', level: 1 })).toBeVisible()
    libraries[0]!.drafts = [{ ...copyFromTemplate(card), name: 'Card as the editor saved it' }]
    const arrive = hold('/api/libraries/news/drafts')
    await tabs.getByRole('link', { name: 'Widgets' }).click()
    await expect.element(page.getByRole('button', { name: 'New', exact: true })).toBeDisabled()
    await expect.element(page.getByRole('button', { name: /template updates/ })).not.toBeInTheDocument()
    arrive()
    await expect.element(page.getByRole('button', { name: 'New', exact: true })).toBeEnabled()
    await expect.element(page.getByRole('button', { name: '3 template updates' })).toBeVisible()
  })

  it('says on the Theme page what the template has changed of the look, and updates it there', async () => {
    const { libraries, app } = overview()
    unmount = mountStudio('/libraries/news/theme', { app })
    await expect.element(page.getByText('The template’s look has changed')).toBeVisible()
    await page.getByRole('button', { name: 'Update', exact: true }).click()
    await expect.poll(() => libraries[0]!.lookTemplate).toEqual(lookOrigin(kitLook(now)))
    await expect.element(page.getByText('The template’s look has changed')).not.toBeInTheDocument()
  })
})
