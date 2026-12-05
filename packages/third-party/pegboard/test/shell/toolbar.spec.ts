import { describe, expect, it } from 'vite-plus/test'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import EditorToolbar from '@/components/shell/EditorToolbar/EditorToolbar.vue'
import EditorToolbarButton from '@/components/shell/EditorToolbar/EditorToolbarButton.vue'

describe('EditorToolbarButton', () => {
  it('is named by its label with an icon alone, and writes it out when asked', () => {
    const toolbar = mount(EditorToolbar, {
      props: { label: 'Editing', float: true },
      slots: {
        default: () => [
          h(EditorToolbarButton, { label: 'Undo', icon: 'i-lucide-undo-2' }),
          h(EditorToolbarButton, { label: 'Share', icon: 'i-lucide-share', showLabel: true }),
        ],
      },
    })
    const [undo, share] = toolbar.findAll('button')
    expect(undo.attributes('aria-label')).toBe('Undo')
    expect(share.attributes('aria-label')).toBeUndefined()
    expect(share.text()).toBe('Share')
    expect(toolbar.classes()).toEqual(expect.arrayContaining(['editor-pill', 'editor-float']))
  })
})
