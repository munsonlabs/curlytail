import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { computed, reactive } from 'vue'
import { Widget, createKit, defineSource, forgetPageState, pageStateOf } from '@curlytail/core'
import type { Definition } from '@curlytail/core'

// A page's likes, shared by every widget drawn with its context: one liked on it is liked in each.
const likes = defineSource<{ id: string }, { liked: Set<string> }>({
  id: 'likes',
  fields: { liked: { type: 'boolean' }, like: { type: 'action' } },
  page: () => reactive({ liked: new Set<string>() }),
  setup: ({ data, page }) => ({
    liked: computed(() => page.liked.has(data.value.id)),
    like: () => page.liked.add(data.value.id),
  }),
})
const kit = createKit({ sources: [likes] })
const card: Definition = {
  version: 2,
  id: 'card',
  root: { id: 'like', type: 'Button', props: { label: 'Like' }, bind: { active: 'likes.liked' }, on: { click: 'likes.like' } },
}
const draw = (context: object) => mount(Widget, { props: { kit, definition: card, data: { id: 'tide' }, context }, attachTo: document.body })
const pressed = (widget: ReturnType<typeof draw>) => widget.get('button').attributes('aria-pressed')

describe('a source’s page state', () => {
  it('is shared by every widget drawn with the same context, and the page reading it, and fresh for another', async () => {
    const page = {}
    const [first, second, elsewhere] = [draw(page), draw(page), draw({})]
    await first.get('button').trigger('click')
    expect([pressed(first), pressed(second), pressed(elsewhere)]).toEqual(['true', 'true', 'false'])
    expect([...pageStateOf(likes, page)!.liked]).toEqual(['tide'])
    for (const widget of [first, second, elsewhere]) widget.unmount()
  })

  it('starts afresh once forgotten, for a page started again on the same context', async () => {
    const page = {}
    const before = draw(page)
    await before.get('button').trigger('click')
    before.unmount()
    forgetPageState(page)
    const after = draw(page)
    expect(pressed(after)).toBe('false')
    expect(pageStateOf(likes, page)!.liked.size).toBe(0)
    after.unmount()
  })
})
