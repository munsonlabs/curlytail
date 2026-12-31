import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { Widget, createKit, defineSource, extendKit } from '@curlytail/core'

const kit = createKit({ id: 'pages' })
const shown = {
  version: 2 as const,
  id: 'shown',
  root: {
    id: 'stack',
    type: 'Stack',
    children: [
      { id: 'size', type: 'Text', bind: { text: 'screen.size' } },
      { id: 'side', type: 'Text', if: 'screen.landscape', props: { text: 'On its side' } },
    ],
  },
}

function resize(width: number, height: number) {
  Object.assign(window, { innerWidth: width, innerHeight: height })
  window.dispatchEvent(new Event('resize'))
}

describe('the screen a page is on, which every kit reads', () => {
  it('is read as the phone, tablet or desktop its width is, and whether it’s on its side, as the window changes', async () => {
    resize(390, 844)
    const widget = mount(Widget, { props: { kit, definition: shown } })
    expect(widget.get('[data-node-id="size"]').text()).toBe('phone')
    expect(widget.find('[data-node-id="side"]').exists()).toBe(false)
    resize(900, 600)
    await widget.vm.$nextTick()
    expect(widget.get('[data-node-id="size"]').text()).toBe('tablet')
    expect(widget.find('[data-node-id="side"]').exists()).toBe(true)
  })

  it('is a kit’s own where it gives a screen source of its own, made with it or added after', () => {
    const own = defineSource({ id: 'screen', fields: { size: { type: 'string' } }, setup: () => ({ size: 'tv' }) })
    expect(createKit({ id: 'own', sources: [own] }).sources.screen).toBe(own)
    expect(extendKit(kit, { sources: [own] }).sources.screen).toBe(own)
    expect(() => createKit({ id: 'twice', sources: [own, own] })).toThrow('[curlytail] two sources share the id "screen"')
    expect(Object.keys(kit.sources.screen!.fields ?? {})).toEqual(['size', 'width', 'landscape'])
  })
})
