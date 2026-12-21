import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { defineComponent, h } from 'vue'
import { defineModule } from '@curlytail/editor/host'
import extensions from '@curlytail/extensions/studio'
import { mountStudio, serve } from './studioApp'

const VIEWER_REASON = 'Only an editor or a publisher can do this: you’re a viewer of News.'

// A module's ask at the Extensions page's place, saying what the page tells it.
const asking = defineModule({
  name: 'ai',
  parts: {
    'extensions-ask': async () =>
      defineComponent({ props: { cantChange: String }, setup: (props) => () => h('p', props.cantChange ?? 'Ask for a block') }),
  },
})

// "news" with a dev link to a dev server's module, and whoever opens the page signed in as `role`.
async function servedAs(role: 'viewer' | 'editor') {
  const { client, signInAs } = await serve()
  await client.requests.api('POST', '/api/extensions/news', { url: new URL('/test/served/dev/sparkline.js', location.href).href })
  await signInAs(role)
}

// A disabled button hears nothing: its reason is on what's round it, which a keyboard reaches.
async function reasonFor(button: ReturnType<typeof page.getByRole>) {
  await expect.element(button).toBeDisabled()
  ;(button.element().closest('.disabled-reason') as HTMLElement).focus()
  const tooltip = page.getByRole('tooltip')
  await expect.element(tooltip).toBeVisible()
  return tooltip.element().textContent
}

let unmount: (() => void) | undefined
afterEach(() => {
  unmount?.()
  unmount = undefined
  vi.unstubAllGlobals()
})

describe('the Extensions page, for each role', () => {
  it('shows a viewer its extensions with adding, fetching again and taking off off, each saying who can', async () => {
    await servedAs('viewer')
    unmount = mountStudio('/libraries/news/extensions', [extensions, asking])
    await expect.element(page.getByText('Dev link', { exact: true })).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Choose a zip…' })).toBeDisabled()
    await expect.element(page.getByText(VIEWER_REASON, { exact: true }).first()).toBeVisible()
    await expect.element(page.getByRole('textbox', { name: 'An extension’s address' })).toBeDisabled()
    expect(await reasonFor(page.getByRole('button', { name: 'Add', exact: true }))).toContain(VIEWER_REASON)
    expect(await reasonFor(page.getByRole('button', { name: 'Take sparkline off' }))).toContain(VIEWER_REASON)
    expect(await reasonFor(page.getByRole('button', { name: 'Load sparkline again' }))).toContain(VIEWER_REASON)
  })

  it('leaves everything on for an editor', async () => {
    await servedAs('editor')
    unmount = mountStudio('/libraries/news/extensions', [extensions, asking])
    await expect.element(page.getByText('Dev link', { exact: true })).toBeVisible()
    await expect.element(page.getByText('Ask for a block')).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Choose a zip…' })).toBeEnabled()
    await expect.element(page.getByRole('button', { name: 'Take sparkline off' })).toBeEnabled()
    await expect.element(page.getByRole('button', { name: 'Load sparkline again' })).toBeEnabled()
  })
})
