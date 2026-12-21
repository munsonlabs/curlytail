import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { defineComponent, h } from 'vue'
import type { Role } from '@curlytail/sdk/api'
import { copyFromTemplate } from '@curlytail/core/editing'
import { defineModule } from '@curlytail/editor/host'
import layouts from '@curlytail/layouts/studio'
import { definitions, home, kit, samples } from './mountLayoutEditor'
import { mountStudio, serve } from './studioApp'

const app = { id: 'stories', kit, samples }
const VIEWER_REASON = 'Only an editor or a publisher can do this: you’re a viewer.'

// A module's ask at the Layouts page's place, saying what the page tells it.
const asking = defineModule({
  name: 'asking',
  parts: {
    'layouts-ask': async () =>
      defineComponent({ props: { cantChange: String }, setup: (props) => () => h('p', { class: 'asked' }, props.cantChange ?? 'Ask away') }),
  },
})

const signedInAs = (role: Role) => serve({ drafts: definitions, layouts: [home()] }, { person: 'kit@example.com', role, admin: false, roles: true })

// A disabled button hears nothing: its reason is on what's round it, which a keyboard reaches.
async function reasonFor(button: ReturnType<typeof page.getByRole>) {
  await expect.element(button).toBeDisabled()
  ;(button.element().parentElement as HTMLElement).focus()
  const tooltip = page.getByRole('tooltip')
  await expect.element(tooltip).toBeVisible()
  return tooltip.element().textContent
}

let unmount: (() => void) | undefined
afterEach(() => {
  unmount?.()
  vi.unstubAllGlobals()
})

describe('the layouts module, for each role', () => {
  it('shows a viewer the layouts with what changes them off, each saying who can', async () => {
    signedInAs('viewer')
    unmount = mountStudio('/libraries/news/layouts', { modules: [layouts, asking], app })
    await expect.element(page.getByText('Home', { exact: true })).toBeVisible()
    expect(await reasonFor(page.getByRole('button', { name: 'New layout' }))).toContain(VIEWER_REASON)
    expect(page.getByText('A lead and the rest, to start').query()).toBeNull()
    await expect.element(page.getByText(VIEWER_REASON, { exact: true }).first()).toBeVisible()
    await page.getByRole('button', { name: 'More for Home' }).click()
    await expect.element(page.getByRole('menuitem', { name: 'Delete' })).toHaveAttribute('aria-disabled', 'true')
    await expect.element(page.getByRole('menuitem', { name: 'Open' })).toHaveAttribute('aria-disabled', 'true')
    await expect.element(page.getByRole('menu').getByText(VIEWER_REASON)).toBeVisible()
  })

  it('shows a viewer a copy the template has changed, its Update off, saying why', async () => {
    serve({ drafts: definitions, layouts: [copyFromTemplate(home())] }, { person: 'kit@example.com', role: 'viewer', admin: false, roles: true })
    unmount = mountStudio('/libraries/news/layouts', { modules: [layouts], app: { ...app, layouts: [{ ...home(), name: 'Home page' }] } })
    await expect.element(page.getByText('Template updated')).toBeVisible()
    expect(await reasonFor(page.getByRole('button', { name: 'Update', exact: true }))).toContain(VIEWER_REASON)
  })

  it('opens a viewer the Layouts page in place of a layout’s editor', async () => {
    signedInAs('viewer')
    unmount = mountStudio('/layouts/news/home', { modules: [layouts], app })
    await expect.element(page.getByRole('heading', { name: 'Layouts', level: 1 })).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'New layout' })).toBeDisabled()
  })

  it('leaves everything on for an editor', async () => {
    signedInAs('editor')
    unmount = mountStudio('/libraries/news/layouts', { modules: [layouts, asking], app })
    await expect.element(page.getByRole('button', { name: 'New layout' }).first()).toBeEnabled()
    await expect.element(page.getByText('Ask away')).toBeVisible()
    await page.getByRole('button', { name: 'More for Home' }).click()
    await expect.element(page.getByRole('menuitem', { name: 'Delete' })).not.toHaveAttribute('aria-disabled')
  })
})
