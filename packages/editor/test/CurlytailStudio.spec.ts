import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { describe, expect, it, vi } from 'vite-plus/test'
import type { Definition } from '@curlytail/core'
import { CurlytailStudio } from '@curlytail/editor'
import { BaseDropdownMenu, BaseSelect } from '@curlytail/pegboard'
import type { BaseMenuItem } from '@curlytail/pegboard'
import { JsonEditor } from '@munsonlabs/jsonpad'
import { card, kit, opened, quote, samples } from './fixtures'

const mountStudio = () => mount(CurlytailStudio, { props: { kit, widgets: [card, quote], samples }, attachTo: document.body })
const lastWidgets = (wrapper: ReturnType<typeof mountStudio>) => wrapper.emitted<[Definition[]]>('update:widgets')!.at(-1)![0]
const choose = (wrapper: ReturnType<typeof mountStudio>, holder: string, value: string) =>
  wrapper.get(holder).getComponent(BaseSelect).setValue(value)
/** The widget as JSON, in jsonpad's editor once it's loaded: its text, and typing into it as its `v-model` does. */
const jsonOf = (wrapper: ReturnType<typeof mountStudio>) => vi.waitFor(() => wrapper.getComponent(JsonEditor))
const openWidget = async (wrapper: ReturnType<typeof mountStudio>, label: string) => {
  const { items } = wrapper.getComponent(BaseDropdownMenu).props() as { items: BaseMenuItem[] }
  items.find((item) => item.label === label)!.onSelect!(new Event('select'))
  await nextTick()
}

describe('<CurlytailStudio>', () => {
  it('draws the open widget with the first sample its match takes', () => {
    const wrapper = mountStudio()
    expect(wrapper.get('.studio-canvas [data-node-id="title"]').text()).toBe('Rail strike called off')
    wrapper.unmount()
  })

  it('docks its panels at the side, each under a head naming it, the issues counted in theirs', async () => {
    const wrapper = mountStudio()
    expect(wrapper.findAll('[data-dock-side="end"] .dock-group-title').map((title) => title.text())).toEqual(['Props', 'Issues', 'JSON'])
    expect(wrapper.find('.issues-count').exists()).toBe(false)
    await (await jsonOf(wrapper)).setValue(JSON.stringify({ ...card, root: { id: 'odd', type: 'Hologram' } }))
    expect(wrapper.get('.issues-count').text()).toBe('1')
    wrapper.unmount()
  })

  it('picks the block clicked on the canvas by its data-node-id, and runs no action', async () => {
    const wrapper = mountStudio()
    await wrapper.get('.studio-canvas [data-node-id="summary"]').trigger('click')
    expect(wrapper.get('.props-panel-title').text()).toBe('Text · summary')
    expect(opened).toEqual([])
    wrapper.unmount()
  })

  it('frames the block picked, named by its type and id', async () => {
    const wrapper = mountStudio()
    expect(wrapper.find('.selection-frame').exists()).toBe(false)
    await wrapper.get('.studio-canvas [data-node-id="summary"]').trigger('click')
    expect(wrapper.get('.selection-frame-tag').text()).toBe('Text summary')
    wrapper.unmount()
  })

  it('redraws a Text whose prop is changed in the panel, and hands the app the new widgets', async () => {
    const wrapper = mountStudio()
    await wrapper.get('.studio-canvas [data-node-id="title"]').trigger('click')
    await choose(wrapper, '[data-prop="variant"]', 'caption')
    expect(wrapper.get('.studio-canvas [data-node-id="title"]').classes()).toContain('is-caption')
    expect(lastWidgets(wrapper)[0]!.root.children![0]!.props).toEqual({ variant: 'caption' })
    wrapper.unmount()
  })

  it('shows a bound prop by its path, and the value written for it as what draws until the path has one', async () => {
    const wrapper = mountStudio()
    await wrapper.get('.studio-canvas [data-node-id="title"]').trigger('click')
    expect(wrapper.get('[data-prop="text"] .prop-field-binding').text()).toBe('story.title')
    await wrapper.get('[data-prop="text"] .prop-field-fallback').setValue('Loading')
    expect(lastWidgets(wrapper)[0]!.root.children![0]!.props).toEqual({ variant: 'title', text: 'Loading' })
    wrapper.unmount()
  })

  it('undoes an edit, and redoes it', async () => {
    const wrapper = mountStudio()
    await wrapper.get('.studio-canvas [data-node-id="summary"]').trigger('click')
    await wrapper.get('[data-prop="text"] input').setValue('Changed')
    await wrapper.get('.studio-undo').trigger('click')
    expect(wrapper.get('.studio-canvas [data-node-id="summary"]').text()).toBe('Words')
    await wrapper.get('.studio-redo').trigger('click')
    expect(wrapper.get('.studio-canvas [data-node-id="summary"]').text()).toBe('Changed')
    expect(wrapper.get<HTMLButtonElement>('.studio-redo').element.disabled).toBe(true)
    wrapper.unmount()
  })

  it('shows the widget as JSON, applies a widget typed into it, and says when what’s typed isn’t one', async () => {
    const wrapper = mountStudio()
    const json = await jsonOf(wrapper)
    expect(JSON.parse((json.props() as { modelValue: string }).modelValue)).toEqual(card)
    await json.setValue('{ "id": "card"')
    expect(wrapper.get('.json-panel-error').text()).toContain('Not JSON yet')
    await json.setValue(JSON.stringify({ ...card, root: { id: 'card', type: 'Text', props: { text: 'Typed' } } }))
    expect(wrapper.get('.studio-canvas').text()).toBe('Typed')
    expect(wrapper.find('.json-panel-error').exists()).toBe(false)
    wrapper.unmount()
  })

  it('lists the issues, and picks the node one is at', async () => {
    const wrapper = mountStudio()
    expect(wrapper.get('.issues-list').text()).toContain('None')
    await (await jsonOf(wrapper)).setValue(JSON.stringify({ ...card, root: { id: 'odd', type: 'Hologram' } }))
    expect(wrapper.get('.issue-row').text()).toContain('Unknown block "Hologram"')
    await wrapper.get('.issue-row-node').trigger('click')
    expect(wrapper.get('.props-panel-title').text()).toBe('Hologram · odd')
    wrapper.unmount()
  })

  it('opens another widget from its menu, drawn with the sample its match takes', async () => {
    const wrapper = mountStudio()
    await openWidget(wrapper, 'quote')
    expect(wrapper.get('.studio-canvas').text()).toBe('Quoted')
    expect(wrapper.emitted('update:selectedId')!.at(-1)).toEqual(['quote'])
    wrapper.unmount()
  })
})
