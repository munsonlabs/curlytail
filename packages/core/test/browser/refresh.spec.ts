import { defineComponent, h, nextTick, shallowRef } from 'vue'
import { render } from 'vitest-browser-vue'
import { describe, expect, it } from 'vite-plus/test'
import { Widget, createKit } from '@curlytail/core'
import type { Definition } from '@curlytail/core'

const card = (words: string): Definition => ({ version: 2, id: 'card', root: { id: 'title', type: 'Text', props: { text: words } } })

// A page with a widget at its top and room to scroll it away, drawn from a library whose copy of the widget changes.
async function aPage(holdsWhileSeen: boolean) {
  const definitions = shallowRef([card('Before')])
  const library = { pick: () => 'card', load: async () => undefined, loadFor: async () => undefined, holdsWhileSeen }
  const kit = { ...createKit(), library }
  const Page = defineComponent(
    () => () => h('div', [h(Widget, { kit, definitions: definitions.value, data: {} }), h('div', { style: 'height: 5000px' })]),
  )
  const screen = await render(Page)
  await expect.element(screen.getByText('Before')).toBeVisible()
  return { screen, refresh: () => (definitions.value = [card('After')]) }
}

describe('a widget a library refreshes, in a browser', () => {
  it('keeps the copy it drew while it’s on screen, and takes the new one once it’s scrolled away', async () => {
    const { screen, refresh } = await aPage(true)
    refresh()
    await nextTick()
    expect(screen.container.textContent).toContain('Before')
    scrollTo(0, 4000)
    await expect.poll(() => screen.container.textContent).toContain('After')
    scrollTo(0, 0)
  })

  it('takes it at once from a loader that draws each change at once, as a preview’s does', async () => {
    const { screen, refresh } = await aPage(false)
    refresh()
    await expect.element(screen.getByText('After')).toBeVisible()
  })
})
