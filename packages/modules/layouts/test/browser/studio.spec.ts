import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { defineComponent, h } from 'vue'
import type { LayoutDefinition } from '@curlytail/core'
import { copyFromTemplate, templateUpdate, withoutTemplate } from '@curlytail/core/editing'
import { pickLayout } from '@curlytail/core/layout'
import { defineModule } from '@curlytail/editor/host'
import { pageHeld } from '@curlytail/pegboard'
import layouts from '@curlytail/layouts/studio'
import { definitions, home, kit, samples } from './mountLayoutEditor'
import { hold, mountStudio, serve, undoOnToast, watchBoxes } from './studioApp'

const app = { id: 'stories', kit, samples, context: { isActive: true } }
const members = (): LayoutDefinition => ({ ...home(), id: 'members', name: 'Members', match: ['app.isActive'] })
const live = { ...home(), name: 'Home as it’s live' }
const discarding = defineModule({
  name: 'releases',
  provides: () => ({
    releases: {
      channelsOf: () => ({}),
      releases: async () => ({ releases: [], channels: {} }),
      liveLayouts: async () => [live],
      discardable: (layout: LayoutDefinition) => (layout.id === 'home' && layout.name !== live.name ? { live } : { why: 'Nothing’s changed' }),
    },
  }),
})
const releases = defineModule({
  name: 'releases',
  parts: { 'layout-trailing': async () => defineComponent(() => () => h('button', { type: 'button' }, 'Publish')) },
})

// A Publish at `layout-trailing` whose code is held back until `arrive`, and which reads what it says before it's drawn,
// until `read`.
function heldPublish() {
  let arrive = () => {}
  const arrived = new Promise<void>((resolve) => (arrive = resolve))
  let read = () => {}
  const reading = new Promise<void>((resolve) => (read = resolve))
  const Publish = defineComponent({
    async setup() {
      await reading
      return () => h('button', { type: 'button' }, 'Publish')
    },
  })
  return { publishing: defineModule({ name: 'releases', parts: { 'layout-trailing': async () => (await arrived, Publish) } }), arrive, read }
}

let unmount: (() => void) | undefined
afterEach(async () => {
  unmount?.()
  vi.unstubAllGlobals()
  // Only where a test changed it: changing it aborts a page's view transition still running.
  if (innerWidth !== 1280) await page.viewport(1280, 800)
})

describe('the layouts module, in a browser', () => {
  it('adds a Layouts tab, and a new layout admitted and saved, opened in the editor', async () => {
    const news = serve({ drafts: definitions, layouts: [] })
    unmount = mountStudio('/libraries/news/layouts', { modules: [layouts], app })
    await expect.element(page.getByRole('link', { name: 'Layouts' })).toBeVisible()
    await page.getByRole('button', { name: 'New layout' }).first().click()
    await page.getByRole('textbox', { name: 'Name' }).fill('Sport')
    await page.getByRole('button', { name: 'Create' }).click()
    await expect.poll(() => news.layouts?.map((layout) => layout.id)).toEqual(['sport'])
    expect(news.layouts![0]).toMatchObject({ version: 1, name: 'Sport', kind: 'layout' })
    await expect.element(page.getByRole('textbox', { name: "The layout's name" })).toHaveValue('Sport')
  })

  it('tries the layouts in their order: one moved earlier is picked first, and one never picked is marked', async () => {
    const news = serve({ drafts: definitions, layouts: [home(), members()] })
    unmount = mountStudio('/libraries/news/layouts', { modules: [layouts], app })
    await expect.element(page.getByText(/^Never used: “Home” is before it/)).toBeVisible()
    await expect.element(page.getByText('3 slots').first()).toBeVisible()
    await page.getByRole('button', { name: 'More for Members' }).click()
    await page.getByRole('menuitem', { name: 'Try it earlier' }).click()
    await expect.poll(() => news.layouts?.map((layout) => layout.id)).toEqual(['members', 'home'])
    await expect.element(page.getByText(/^Never used/)).not.toBeInTheDocument()
    expect(pickLayout(news.layouts ?? [], (path) => (path === 'app.isActive' ? true : undefined))?.id).toBe('members')
  })

  it('marks each copy of a layout the template has changed, updating one left as it was in a click, with Undo', async () => {
    const homeNow = { ...home(), name: 'Home page' }
    const news = serve({ drafts: definitions, layouts: [copyFromTemplate(home())] })
    unmount = mountStudio('/libraries/news/layouts', { modules: [layouts], app: { ...app, layouts: [homeNow] } })
    await expect.element(page.getByText('Template updated')).toBeVisible()
    await page.getByRole('button', { name: 'Update', exact: true }).click()
    await expect.poll(() => news.layouts).toEqual([copyFromTemplate(homeNow)])
    await expect.element(page.getByText('Template updated')).not.toBeInTheDocument()
    await undoOnToast('Updated Home to the template’s')
    await expect.poll(() => news.layouts).toEqual([copyFromTemplate(home())])
  })

  it('saves a template update once, so it never clashes with itself', async () => {
    const homeNow = { ...home(), name: 'Home page' }
    const news = serve({ drafts: definitions, layouts: [copyFromTemplate(home())] })
    unmount = mountStudio('/libraries/news/layouts', { modules: [layouts], app: { ...app, layouts: [homeNow] } })
    await page.getByRole('button', { name: 'Update', exact: true }).click()
    await expect.poll(() => news.layouts).toEqual([copyFromTemplate(homeNow)])
    await expect.poll(() => pageHeld.value).toBe(false)
    expect(news.layoutSaves).toBe(1)
    await expect.element(page.getByText(/Someone else changed/)).not.toBeInTheDocument()
  })

  it('reviews an edited copy against its changed template layout, and merges the two', async () => {
    const homeNow: LayoutDefinition = { ...home(), columns: 24 }
    const news = serve({ drafts: definitions, layouts: [{ ...copyFromTemplate(home()), name: 'Our home' }] })
    unmount = mountStudio('/libraries/news/layouts', { modules: [layouts], app: { ...app, layouts: [homeNow] } })
    await page.getByRole('button', { name: 'Review' }).click()
    const dialog = page.getByRole('dialog')
    await expect.element(dialog.getByText('Changed the columns from 12 to 24')).toBeVisible()
    await expect.element(dialog.getByText('Changed the name from "Home" to "Our home"')).toBeVisible()
    await dialog.getByRole('button', { name: 'Merge' }).click()
    await expect.poll(() => news.layouts?.[0]?.columns).toBe(24)
    expect(withoutTemplate(news.layouts![0]!)).toEqual({ ...homeNow, name: 'Our home' })
    expect(templateUpdate(news.layouts![0]!, [homeNow])).toBeUndefined()
  })

  it('copies the template’s layouts it adds, each knowing where it came from', async () => {
    const news = serve({ drafts: definitions, layouts: [members()] })
    unmount = mountStudio('/libraries/news/layouts', { modules: [layouts], app: { ...app, layouts: [home()] } })
    await page.getByRole('button', { name: 'Apply template' }).click()
    await expect.poll(() => news.layouts).toEqual([members(), copyFromTemplate(home())])
  })

  it('puts a layout changed since what’s live back to how it is there, where a module publishes them', async () => {
    const news = serve({ drafts: definitions, layouts: [home(), members()] })
    unmount = mountStudio('/libraries/news/layouts', { modules: [layouts, discarding], app })
    await expect.element(page.getByText('Changed since live')).toBeVisible()
    await page.getByRole('button', { name: 'More for Home' }).click()
    await page.getByRole('menuitem', { name: 'Discard changes' }).click()
    await page.getByRole('button', { name: 'More for Home' }).click()
    await page.getByRole('menuitem', { name: 'Discard its changes?' }).click()
    await expect.poll(() => news.layouts?.map((layout) => layout.name)).toEqual(['Home as it’s live', 'Members'])
    expect(page.getByRole('button', { name: 'More for Members' }).elements()).toHaveLength(1)
  })

  it('discards a layout’s changes in its editor, back to how it’s live, and undo brings them back', async () => {
    const news = serve({ drafts: definitions, layouts: [home()] })
    unmount = mountStudio('/layouts/news/home', { modules: [layouts, discarding], app })
    await page.getByRole('button', { name: 'Discard changes' }).click()
    await expect.element(page.getByText('Home as it’s live is back to how it’s live')).toBeVisible()
    await expect.poll(() => news.layouts?.map((layout) => layout.name)).toEqual(['Home as it’s live'])
    await expect.element(page.getByRole('button', { name: 'Discard changes' })).not.toBeInTheDocument()
    await page.getByRole('button', { name: 'Undo', exact: true }).first().click()
    await expect.poll(() => news.layouts?.map((layout) => layout.name)).toEqual(['Home'])
  })

  it('keeps Discard changes in the toolbar’s ⋯ when there isn’t room for it beside Publish', async () => {
    await page.viewport(390, 800)
    const news = serve({ drafts: definitions, layouts: [home()] })
    unmount = mountStudio('/layouts/news/home', { modules: [layouts, discarding, releases], app })
    await expect.element(page.getByRole('button', { name: 'Publish' })).toBeVisible()
    await page.getByRole('button', { name: 'More' }).click()
    await page.getByRole('menuitem', { name: 'Discard changes' }).click()
    await expect.poll(() => news.layouts?.map((layout) => layout.name)).toEqual(['Home as it’s live'])
    expect(page.getByRole('button', { name: 'Discard changes' }).elements()).toHaveLength(0)
    unmount()
    unmount = undefined
    await page.viewport(1280, 800)
  })

  it.each([
    ['on a screen', 1280],
    ['on a phone', 414],
  ])(
    'opens the layout editor once its widgets and its bars’ parts are in, at the zoom and width it keeps, nothing moving once drawn, %s',
    async (_, width) => {
      await page.viewport(width, 800)
      serve({ drafts: definitions, layouts: [home()] })
      const arriveDrafts = hold('/api/libraries/news/drafts')
      const { publishing, arrive, read } = heldPublish()
      const watching = watchBoxes('.layout-canvas-frame, .layout-canvas [data-slot], [data-top-bar]')
      unmount = mountStudio('/layouts/news/home', { modules: [layouts, publishing], app })
      const skeleton = page.getByRole('status', { name: 'Opening the library…' })
      await expect.element(skeleton).toBeVisible()
      arriveDrafts()
      arrive()
      await new Promise((resolve) => setTimeout(resolve, 100))
      expect(skeleton.query()).not.toBeNull()
      read()
      await expect.element(page.getByRole('button', { name: 'Publish' })).toBeVisible()
      await expect.element(page.getByText('Rail strike called off')).toBeVisible()
      await new Promise(requestAnimationFrame)
      expect(watching.stop()).toEqual([])
    },
  )

  it('has a Layouts tab for every app’s library, and a webview’s only when its page lays something out', () => {
    const shows = layouts.pages![0]!.tab!.shows!
    const hostWith = (workspace: { owner?: string; layouts: unknown[] }) =>
      ({ workspaceFor: () => workspace }) as unknown as Parameters<typeof shows>[0]
    expect(shows(hostWith({ layouts: [] }), 'news')).toBe(true)
    expect(shows(hostWith({ owner: 'news', layouts: [] }), 'news.player')).toBe(false)
    expect(shows(hostWith({ owner: 'news', layouts: [home()] }), 'news.reels')).toBe(true)
  })

  it('draws Publish at layout-trailing only with a module that puts it there', async () => {
    serve({ drafts: definitions, layouts: [home()] })
    unmount = mountStudio('/layouts/news/home', { modules: [layouts], app })
    await expect.element(page.getByRole('textbox', { name: "The layout's name" })).toBeVisible()
    expect(document.body.textContent).not.toContain('Publish')
    unmount()
    serve({ drafts: definitions, layouts: [home()] })
    unmount = mountStudio('/layouts/news/home', { modules: [layouts, releases], app })
    await expect.element(page.getByRole('button', { name: 'Publish' })).toBeVisible()
  })
})
