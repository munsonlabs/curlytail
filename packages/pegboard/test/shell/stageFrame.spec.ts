import { describe, expect, it } from 'vite-plus/test'
import { mount } from '@vue/test-utils'
import StageFrame from '@/components/shell/StageFrame/StageFrame.vue'

describe('StageFrame', () => {
  it('draws its name and tools in its head, what’s on it on the dotted stage, and its foot', () => {
    const frame = mount(StageFrame, {
      props: { label: 'Preview', icon: 'i-lucide-sun', ui: { body: 'dark' } },
      slots: { default: '<p class="on-stage">A card</p>', tools: '<button>Zoom</button>', foot: 'Drawn by “card”' },
    })
    expect(frame.element.tagName).toBe('SECTION')
    expect(frame.get('[data-slot="label"]').text()).toBe('Preview')
    expect(frame.get('[data-slot="tools"]').text()).toBe('Zoom')
    const body = frame.get('[data-slot="body"]')
    expect(body.classes()).toEqual(expect.arrayContaining(['editor-stage', 'dark']))
    expect(body.find('.on-stage').exists()).toBe(true)
    expect(frame.get('[data-slot="foot"]').text()).toBe('Drawn by “card”')
  })

  it('has no head and no foot when it’s given neither', () => {
    const frame = mount(StageFrame, { props: { as: 'main' }, slots: { default: 'The stage alone' } })
    expect(frame.element.tagName).toBe('MAIN')
    expect(frame.find('[data-slot="head"]').exists()).toBe(false)
    expect(frame.find('[data-slot="foot"]').exists()).toBe(false)
  })

  it('puts its own title in place of its icon and name', () => {
    const frame = mount(StageFrame, { props: { label: 'Unused' }, slots: { title: '<h2>Story card</h2>' } })
    expect(frame.get('[data-slot="title"]').text()).toBe('Story card')
    expect(frame.find('[data-slot="label"]').exists()).toBe(false)
  })
})
