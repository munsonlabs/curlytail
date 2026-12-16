import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vite-plus/test'
import { Widget, createKit } from '@curlytail/core'

const sigil = vi.hoisted(() => ({ loaded: false }))
vi.mock('@munsonlabs/sigil', () => {
  sigil.loaded = true
  return {}
})

describe('the Icon block', () => {
  it('is an entry of its own, so an app that never imports it never loads sigil', () => {
    const definition = { version: 2, id: 'w', root: { id: 'icon', type: 'Icon', props: { name: 'star' } } }
    expect(
      mount(Widget, { props: { kit: createKit(), definition } })
        .find('[data-node-id="icon"]')
        .exists(),
    ).toBe(false)
    expect(sigil.loaded).toBe(false)
  })
})
