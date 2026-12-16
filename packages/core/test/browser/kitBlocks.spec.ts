import { render } from 'vitest-browser-vue'
import { describe, expect, it, vi } from 'vite-plus/test'
import { defineComponent, h } from 'vue'
import { Widget, createKit, defineBlock } from '@curlytail/core'

// A poll drawn on its own token's colour, saying which answer was picked.
const Poll = defineComponent({
  emits: ['vote'],
  setup:
    (_, { emit }) =>
    () =>
      h('button', { class: 'poll', style: 'background: var(--w-poll-bg)', onClick: () => emit('vote', 'Yes') }, 'Yes'),
})
const poll = defineBlock({
  type: 'Poll',
  container: false,
  props: {},
  component: Poll,
  events: { vote: {} },
  tokens: [{ name: 'poll-bg', default: 'rgb(255, 215, 0)' }],
})

describe('a kit’s own block, in a browser', () => {
  it('draws in its own token’s default, and runs what its event is bound to past the guard', async () => {
    const vote = vi.fn()
    const guard = vi.fn(() => true)
    const app = { id: 'app', fields: { vote: { type: 'action' as const } }, setup: () => ({ vote }) }
    const kit = createKit({ sources: [app], blocks: [poll], guard })
    const screen = await render(Widget, {
      props: { kit, definition: { version: 2, id: 'w', root: { id: 'poll', type: 'Poll', on: { vote: 'app.vote' } } } },
    })
    const button = screen.getByRole('button', { name: 'Yes' })
    expect(getComputedStyle(button.element()).backgroundColor).toBe('rgb(255, 215, 0)')
    await button.click()
    expect(vote).toHaveBeenCalledWith('Yes')
    expect(guard).toHaveBeenCalledWith(expect.objectContaining({ action: 'app.vote', arg: 'Yes', node: 'poll' }))
  })
})
