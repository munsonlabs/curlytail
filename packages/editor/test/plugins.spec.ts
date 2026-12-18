import { mount } from '@vue/test-utils'
import { defineComponent, h, isReactive, reactive } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { CurlytailEditor, definePlugin, useEditor } from '@curlytail/editor'
import type { Editor, EditorPlugin } from '@curlytail/editor'
import { card, kit, samples } from './fixtures'

afterEach(() => vi.restoreAllMocks())

const Note = defineComponent({ props: { text: String }, setup: (props) => () => h('p', { class: 'note' }, props.text) })
const mountWith = (...plugins: EditorPlugin[]) =>
  mount(CurlytailEditor, { props: { kit, widgets: [card], samples, plugins, tour: false }, attachTo: document.body })

describe('definePlugin', () => {
  it('marks a plugin raw, so its components are never made reactive', () => {
    const plugin = definePlugin({ name: 'count', toolbar: [Note] })
    expect(isReactive(reactive({ plugin }).plugin)).toBe(false)
  })

  it('warns in development of a part the editor doesn’t read, and the editor leaves it alone', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    definePlugin({ name: 'fine', toolbar: [] })
    expect(warn).not.toHaveBeenCalled()
    const typo = definePlugin({ name: 'typo', toolbars: [Note] } as EditorPlugin)
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('“toolbars”'))
    const wrapper = mountWith(typo)
    expect(wrapper.find('.note').exists()).toBe(false)
    wrapper.unmount()
  })
})

describe('a plugin in the editor', () => {
  it('adds its panels as tabs of their group, the one that says so open', () => {
    const wrapper = mountWith(
      definePlugin({
        name: 'layers',
        panels: [
          { id: 'layers', label: 'Layers', icon: 'i-lucide-layers', side: 'start', group: 'tree', open: true, component: Note },
          { id: 'insert', label: 'Insert', icon: 'i-lucide-plus', side: 'start', group: 'tree', component: Note },
        ],
      }),
    )
    const side = wrapper.get('[data-dock-side="start"]')
    expect(side.get('.dock-group-title').text()).toBe('Layers')
    expect(side.findAll('[role="tab"]').map((tab) => tab.attributes('aria-label'))).toEqual(['Insert'])
    wrapper.unmount()
  })

  it('leaves out the editor’s panel one of its panels replaces', async () => {
    const wrapper = mountWith(
      definePlugin({
        name: 'design',
        panels: [{ id: 'design', label: 'Design', icon: 'i-lucide-pencil-ruler', side: 'end', float: true, replaces: 'props', component: Note }],
      }),
    )
    await wrapper.get('.editor-canvas [data-node-id="summary"]').trigger('click')
    expect(wrapper.find('.props-panel').exists()).toBe(false)
    expect(wrapper.findAll('[data-panel-button]').map((button) => button.attributes('aria-label'))).toContain('Design')
    wrapper.unmount()
  })

  it('draws a part with its props, and one with a rule only while it holds', async () => {
    const wrapper = mountWith(
      definePlugin({
        name: 'notes',
        bottomBar: [
          { component: Note, props: (editor: Editor) => ({ text: `Open: ${editor.selectedId}` }) },
          { component: Note, props: { text: 'Trying' }, show: (editor: Editor) => editor.pointer === 'try' },
        ],
      }),
    )
    expect(wrapper.findAll('.note').map((note) => note.text())).toEqual(['Open: card'])
    await wrapper.get('[aria-label="Try"]').trigger('click')
    expect(wrapper.findAll('.note').map((note) => note.text())).toEqual(['Open: card', 'Trying'])
    wrapper.unmount()
  })

  it('is set up with the editor, and reaches another plugin’s service, or nothing without it', () => {
    const ai = { ask: vi.fn() }
    let reached: unknown = 'not yet'
    const Asker = defineComponent(() => {
      reached = [useEditor().service('ai'), useEditor().service('releases')]
      return () => null
    })
    const setup = vi.fn()
    const wrapper = mountWith(definePlugin({ name: 'ai', provides: { ai } }), definePlugin({ name: 'asker', overlays: [Asker], setup }))
    expect(reached).toEqual([ai, undefined])
    expect(setup).toHaveBeenCalledWith(expect.objectContaining({ selectedId: 'card' }))
    wrapper.unmount()
  })
})
