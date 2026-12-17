import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { defineComponent, h } from 'vue'
import type { LayoutDefinition } from '@curlytail/core'
import { pickLayout } from '@curlytail/core/layout'
import { defineModule } from '@curlytail/editor/host'
import layouts from '@curlytail/layouts/studio'
import { definitions, home, kit, samples } from './mountLayoutEditor'
import { mountStudio, serve } from './studioApp'

const app = { id: 'stories', kit, samples, context: { isActive: true } }
const members = (): LayoutDefinition => ({ ...home(), id: 'members', name: 'Members', match: ['app.isActive'] })
const releases = defineModule({
  name: 'releases',
  parts: { 'layout-trailing': async () => defineComponent(() => () => h('button', { type: 'button' }, 'Publish')) },
})

let unmount: (() => void) | undefined
afterEach(() => {
  unmount?.()
  vi.unstubAllGlobals()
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

  it('puts a layout changed since what’s live back to how it is there, where a module publishes them', async () => {
    const live = { ...home(), name: 'Home as it’s live' }
    const discarding = defineModule({
      name: 'releases',
      provides: () => ({
        releases: {
          liveLayouts: async () => [live],
          discardable: (layout: LayoutDefinition) => (layout.id === 'home' ? { live } : { why: 'It was never made live' }),
        },
      }),
    })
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
