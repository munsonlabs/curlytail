import { mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import { describe, expect, it, vi } from 'vite-plus/test'
import type { Definition } from '@curlytail/core'
import { CurlytailEditor } from '@curlytail/editor'
import { BaseCommandPalette, BaseDropdownMenu, BaseSelect, useToaster } from '@curlytail/pegboard'
import type { BaseMenuItem, BasePaletteGroup } from '@curlytail/pegboard'
import { JsonEditor } from '@curlytail/pegboard/json'
import { card, kit, opened, quote, samples } from './fixtures'

const mountEditor = () => mount(CurlytailEditor, { props: { kit, widgets: [card, quote], samples }, attachTo: document.body })
const lastWidgets = (wrapper: ReturnType<typeof mountEditor>) => wrapper.emitted<[Definition[]]>('update:widgets')!.at(-1)![0]
const choose = (wrapper: ReturnType<typeof mountEditor>, holder: string, value: string) =>
  wrapper.get(holder).getComponent(BaseSelect).setValue(value)
/** The widget as JSON, in pegboard's JSON editor once it's loaded: its text, and typing into it as its `v-model` does. */
const jsonOf = (wrapper: ReturnType<typeof mountEditor>) => vi.waitFor(() => wrapper.getComponent(JsonEditor))
const focusedFrame = (wrapper: ReturnType<typeof mountEditor>) => wrapper.get('[data-frame-focused] .canvas-frame-paper')
const openWidget = async (wrapper: ReturnType<typeof mountEditor>, label: string) => {
  await wrapper.get('.identity-bar-name').trigger('click')
  await nextTick()
  const menus = wrapper.findAllComponents(BaseDropdownMenu).flatMap((menu) => (menu.props() as { items: BaseMenuItem[][] }).items.flat())
  const palette = (wrapper.getComponent(BaseCommandPalette).props() as { groups: BasePaletteGroup[] }).groups.flatMap((group) => group.items ?? [])
  ;[...menus, ...palette].find((item) => item.label === label)!.onSelect!(new Event('select'))
  await nextTick()
}

describe('<CurlytailEditor>', () => {
  it('draws the open widget with the first sample its match takes', () => {
    const wrapper = mountEditor()
    expect(wrapper.get('.editor-canvas [data-node-id="title"]').text()).toBe('Rail strike called off')
    wrapper.unmount()
  })

  it('draws one frame, on the first sample the widget takes, saying it’s focused and the variant it draws', async () => {
    const wrapper = mount(CurlytailEditor, { props: { kit, widgets: [quote], samples }, attachTo: document.body })
    const frames = wrapper.findAll('.editor-canvas-frame')
    expect(
      frames.map((frame) => [
        frame.find('.canvas-frame-label').text(),
        frame.attributes('data-frame-focused'),
        frame.attributes('data-frame-variant'),
      ]),
    ).toEqual([['Sample 1', 'true', 'base']])
    wrapper.unmount()
  })

  it('says so when no sample matches the widget, and adds one it does', async () => {
    const video = { ...card, match: [{ path: 'type', op: 'equals' as const, value: 'video' }] }
    const wrapper = mount(CurlytailEditor, { props: { kit, widgets: [video], samples }, attachTo: document.body })
    expect(wrapper.get('.editor-canvas-empty').text()).toContain('No sample matches this widget')
    await wrapper.get('.editor-canvas-empty button').trigger('click')
    expect(wrapper.emitted<[unknown[]]>('update:samples')!.at(-1)![0]).toEqual([...samples, { type: 'video' }])
    expect(wrapper.findAll('.editor-canvas-frame')).toHaveLength(1)
    wrapper.unmount()
  })

  it('draws the canvas and the bars round it, and the editor’s own panels, the Theme and the JSON among them', async () => {
    const wrapper = mountEditor()
    expect(wrapper.find('.editor-canvas [data-frame-focused]').exists()).toBe(true)
    expect(wrapper.findAll('[data-top-bar], [data-bottom-bar]').map((bar) => bar.attributes('aria-label'))).toEqual([
      'Widget',
      'Width and light or dark',
      'Editor',
      'Canvas',
    ])
    expect(wrapper.findAll('[data-panel-button]').map((button) => button.attributes('aria-label'))).toEqual(['Theme', 'Icons', 'Data', 'JSON'])
    await wrapper.get('[data-panel-button="theme"]').trigger('click')
    expect(wrapper.find('.theme-tab').exists()).toBe(true)
    wrapper.unmount()
  })

  it('draws the app’s own at the start of the widget’s bar and the end of the toolbar, told when they’re folded', () => {
    const wrapper = mount(CurlytailEditor, {
      props: { kit, widgets: [card], samples, tour: false },
      slots: {
        leading: ({ compact }: { compact: boolean }) => h('span', { class: 'app-mark' }, compact ? 'A' : 'An app'),
        actions: () => h('button', { class: 'app-publish' }, 'Publish'),
      },
      attachTo: document.body,
    })
    expect(wrapper.get('.identity-bar .app-mark').text()).toBe('An app')
    expect(wrapper.get('.tool-bar .app-publish').text()).toBe('Publish')
    wrapper.unmount()
  })

  it('says with no widget open to start one from the widget menu, and that Data needs one', async () => {
    const wrapper = mount(CurlytailEditor, { props: { kit, widgets: [], samples, tour: false }, attachTo: document.body })
    expect(wrapper.get('.editor-canvas-empty').text()).toContain('No widget')
    expect(wrapper.get('.editor-canvas-empty').text()).toContain('Start one from the widget menu, top left.')
    await wrapper.get('[data-panel-button="data"]').trigger('click')
    expect(wrapper.get('.fetch-panel').text()).toContain('Open a widget to give it data from a URL.')
    wrapper.unmount()
  })

  it('docks its panels at the side, each under a head naming it', () => {
    const wrapper = mountEditor()
    expect(wrapper.findAll('[data-dock-side="end"] .dock-group-title').map((title) => title.text())).toEqual(['JSON'])
    wrapper.unmount()
  })

  it('picks the block clicked on the canvas by its data-node-id, its props in a card floating beside it, and runs no action', async () => {
    const wrapper = mountEditor()
    expect(wrapper.find('.props-panel').exists()).toBe(false)
    await wrapper.get('.editor-canvas [data-node-id="summary"]').trigger('click')
    expect(wrapper.get('.dock-floating .props-panel-title').text()).toBe('Text · summary')
    expect(opened).toEqual([])
    wrapper.unmount()
  })

  it('frames the block picked, named by its type and id', async () => {
    const wrapper = mountEditor()
    expect(wrapper.find('.selection-frame').exists()).toBe(false)
    await wrapper.get('.editor-canvas [data-node-id="summary"]').trigger('click')
    expect(wrapper.get('.selection-frame-tag').text()).toBe('Text summary')
    wrapper.unmount()
  })

  it('redraws a Text whose prop is changed in the panel, and hands the app the new widgets', async () => {
    const wrapper = mountEditor()
    await wrapper.get('.editor-canvas [data-node-id="title"]').trigger('click')
    await choose(wrapper, '[data-prop="variant"]', 'caption')
    expect(wrapper.get('.editor-canvas [data-node-id="title"]').classes()).toContain('is-caption')
    expect(lastWidgets(wrapper)[0]!.root.children![0]!.props).toEqual({ variant: 'caption' })
    wrapper.unmount()
  })

  it('shows a bound prop by its path, and the value written for it as what draws until the path has one', async () => {
    const wrapper = mountEditor()
    await wrapper.get('.editor-canvas [data-node-id="title"]').trigger('click')
    expect(wrapper.get('[data-prop="text"] .prop-field-binding').text()).toBe('story.title')
    await wrapper.get('[data-prop="text"] .prop-field-fallback').setValue('Loading')
    expect(lastWidgets(wrapper)[0]!.root.children![0]!.props).toEqual({ variant: 'title', text: 'Loading' })
    wrapper.unmount()
  })

  it('undoes an edit, and redoes it', async () => {
    const wrapper = mountEditor()
    await wrapper.get('.editor-canvas [data-node-id="summary"]').trigger('click')
    await wrapper.get('[data-prop="text"] input').setValue('Changed')
    await wrapper.get('.tool-bar-undo').trigger('click')
    expect(wrapper.get('.editor-canvas [data-node-id="summary"]').text()).toBe('Words')
    await wrapper.get('.tool-bar-redo').trigger('click')
    expect(wrapper.get('.editor-canvas [data-node-id="summary"]').text()).toBe('Changed')
    expect(wrapper.get<HTMLButtonElement>('.tool-bar-redo').element.disabled).toBe(true)
    wrapper.unmount()
  })

  it('shows the widget as JSON, applies a widget typed into it, and says when what’s typed isn’t one', async () => {
    const wrapper = mountEditor()
    const json = await jsonOf(wrapper)
    expect(JSON.parse((json.props() as { modelValue: string }).modelValue)).toEqual(card)
    await json.setValue(JSON.stringify({ id: 'card' }))
    expect(wrapper.get('.json-panel-error').text()).toBe('A widget needs a root')
    expect(wrapper.get('.json-panel-state').text()).toBe('Not applied')
    await json.setValue(JSON.stringify({ ...card, root: { id: 'card', type: 'Text', props: { text: 'Typed' } } }))
    expect(focusedFrame(wrapper).text()).toBe('Typed')
    expect(wrapper.find('.json-panel-error').exists()).toBe(false)
    expect(wrapper.get('.json-panel-state').text()).toBe('Applies as you type')
    wrapper.unmount()
  })

  it('lists the issues under the JSON, and picks the node one is at', async () => {
    const wrapper = mountEditor()
    expect(wrapper.get('.json-panel-issues').text()).toContain('None')
    expect(wrapper.find('.json-panel-count').exists()).toBe(false)
    await (await jsonOf(wrapper)).setValue(JSON.stringify({ ...card, root: { id: 'odd', type: 'Hologram' } }))
    expect(wrapper.get('.json-panel-count').text()).toBe('1')
    const issue = wrapper.get('.json-panel-issues .issue-list-item')
    expect(issue.text()).toBe('#odd Unknown block "Hologram"')
    await issue.trigger('click')
    expect(wrapper.get('.props-panel-title').text()).toBe('Hologram · odd')
    wrapper.unmount()
  })

  it('counts the issues in the toolbar, errors and warnings apart', async () => {
    const wrapper = mountEditor()
    expect(wrapper.get('.issues-button').attributes('aria-label')).toBe('No issues')
    await (await jsonOf(wrapper)).setValue(JSON.stringify({ ...card, root: { id: 'odd', type: 'Hologram', props: { colour: 'red' } } }))
    expect(wrapper.get('.issues-button').attributes('aria-label')).toBe('1 error, 0 warnings')
    expect(wrapper.get('.issues-button').text()).toBe('1')
    wrapper.unmount()
  })

  it('deletes the open widget from its menu, opening its neighbour, and can put it back', async () => {
    const wrapper = mountEditor()
    await openWidget(wrapper, 'Delete this widget')
    expect(lastWidgets(wrapper).map((widget) => widget.id)).toEqual(['quote'])
    expect(focusedFrame(wrapper).text()).toBe('Quoted')
    useToaster().toasts.value.at(-1)!.actions![0]!.onClick!(new MouseEvent('click'))
    await nextTick()
    expect(lastWidgets(wrapper).map((widget) => widget.id)).toEqual(['card', 'quote'])
    expect(wrapper.get('.editor-canvas [data-node-id="title"]').text()).toBe('Rail strike called off')
    wrapper.unmount()
  })

  it('keeps a widget a page around it draws by name, saying so where Delete would be', async () => {
    const wrapper = mount(CurlytailEditor, { props: { kit, widgets: [card, quote], samples, kept: { card: 'header' } }, attachTo: document.body })
    await wrapper.get('.identity-bar-name').trigger('click')
    await nextTick()
    const items = wrapper.findAllComponents(BaseDropdownMenu).flatMap((menu) => (menu.props() as { items: BaseMenuItem[][] }).items.flat())
    expect(items.find((item) => item.label === 'Delete this widget')).toBeUndefined()
    expect(items.find((item) => item.label === 'The page draws it as its header')).toMatchObject({ disabled: true })
    wrapper.unmount()
  })

  it('opens another widget from its menu, drawn with the sample its match takes', async () => {
    const wrapper = mountEditor()
    await openWidget(wrapper, 'quote')
    expect(focusedFrame(wrapper).text()).toBe('Quoted')
    expect(wrapper.emitted('update:selectedId')!.at(-1)).toEqual(['quote'])
    wrapper.unmount()
  })
})
