import { describe, expect, it } from 'vite-plus/test'
import { flushPromises, mount } from '@vue/test-utils'
import BaseSplitPanes from '@/components/base/BaseSplitPanes/BaseSplitPanes.vue'

const panes = [
  { id: 'layers', label: 'Layers', size: 25 },
  { id: 'canvas', size: 50 },
  { id: 'inspector', label: 'Inspector', size: 25 },
]

describe('BaseSplitPanes', () => {
  it('draws each pane from the slot named for it, with a handle between each named for the pane before it', async () => {
    const split = mount(BaseSplitPanes, {
      props: { panes, direction: 'vertical', stack: false },
      slots: { layers: 'Layers', canvas: 'Canvas', inspector: 'Inspector' },
      attachTo: document.body,
    })
    await flushPromises()
    expect(split.findAll('[data-slot="pane"]').map((pane) => pane.text())).toEqual(['Layers', 'Canvas', 'Inspector'])
    expect(split.findAll('[role="separator"]').map((handle) => handle.attributes('aria-label'))).toEqual(['Resize Layers', 'Resize canvas'])
    expect(split.attributes('data-orientation')).toBe('vertical')
    split.unmount()
  })

  it('gives its panes and handles the classes `ui` names for them', async () => {
    const split = mount(BaseSplitPanes, {
      props: { panes, stack: false, ui: { root: 'my-split', pane: 'my-pane', handle: 'my-handle' } },
      attachTo: document.body,
    })
    await flushPromises()
    expect(split.classes()).toContain('my-split')
    expect(split.findAll('.my-pane')).toHaveLength(3)
    expect(split.findAll('.my-handle')).toHaveLength(2)
    split.unmount()
  })
})
