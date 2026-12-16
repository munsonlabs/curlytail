import { describe, expect, it, vi } from 'vitest'
import { computed } from 'vue'
import { mount } from '@vue/test-utils'
import { createKit } from '@curlytail/core'
import { clone, parentOf, pathTo } from '@curlytail/core/editing'
import { createStudio, CurlytailStudio } from '@curlytail/editor'

const open = vi.fn()
const kit = createKit({
  sources: [
    { id: 'story', fields: { title: { type: 'string' } }, setup: ({ data }) => ({ title: computed(() => data.value.title) }) },
    { id: 'actions', fields: { open: { type: 'action' } }, setup: () => ({ open }) },
  ],
})

const card = {
  version: 2,
  id: 'card',
  match: [{ path: 'type', op: 'equals', value: 'article' }],
  root: {
    id: 'card',
    type: 'Card',
    on: { click: 'actions.open' },
    children: [
      { id: 'title', type: 'Text', props: { variant: 'title' }, bind: { text: 'story.title' } },
      { id: 'summary', type: 'Text', props: { text: 'Words' } },
    ],
  },
}
const quote = { version: 2, id: 'quote', root: { id: 'words', type: 'Text', props: { text: 'Quoted' } } }
const samples = [{ type: 'quote' }, { type: 'article', title: 'Rail strike called off' }]

describe("milestone 12: an editor's tree", () => {
  it("finds a node's parent and the way down to it, and copies a definition", () => {
    expect(parentOf(card.root, 'summary').id).toBe('card')
    expect(parentOf(card.root, 'card')).toBeUndefined()
    expect(pathTo(card.root, 'summary')).toEqual(['card', 'summary'])
    expect(clone(card)).toEqual(card)
    expect(clone(card)).not.toBe(card)
  })
})

describe("milestone 12: the studio's state", () => {
  const studio = () => createStudio({ kit, widgets: [card, quote] })

  it('opens the first widget, with nothing picked, and opens another with nothing to undo', () => {
    const state = studio()
    expect(state.selected).toBe(card)
    state.selectNode('title')
    expect(state.selectedNode.id).toBe('title')
    state.select('quote')
    expect(state.selected).toBe(quote)
    expect(state.node).toBeUndefined()
  })

  it('applies an edit to a copy, never to the widgets it was given', () => {
    const state = studio()
    const given = state.widgets
    state.apply((draft) => (draft.root.children[1].props.text = 'Changed'))
    expect(state.selected.root.children[1].props.text).toBe('Changed')
    expect(card.root.children[1].props.text).toBe('Words')
    expect(state.widgets).not.toBe(given)
    expect(state.widgets[1]).toBe(quote)
  })

  it('undoes an edit, and redoes it', () => {
    const state = studio()
    state.apply({ ...card, name: 'Card' })
    expect(state.canUndo).toBe(true)
    state.undo()
    expect(state.selected).toEqual(card)
    state.redo()
    expect(state.selected.name).toBe('Card')
    expect(state.canRedo).toBe(false)
  })

  it('says what is wrong with the open widget as it changes', () => {
    const state = studio()
    expect(state.issues).toEqual([])
    state.apply((draft) => (draft.root.children[0].type = 'Hologram'))
    expect(state.issues).toEqual([{ nodeId: 'title', message: 'Unknown block "Hologram"' }])
  })
})

describe('milestone 12: <CurlytailStudio>', () => {
  const mountStudio = () => mount(CurlytailStudio, { props: { kit, widgets: [card, quote], samples }, attachTo: document.body })
  /** Picks `value` in the menu inside `holder`: a native `<select>`, or a UI kit's select component, which has none. */
  const choose = async (holder, value) => {
    const native = holder.find('select')
    await (native.exists() ? native : holder.getComponent({ name: 'BaseSelect' })).setValue(value)
  }
  /** The widget as JSON: a native `<textarea>`, or a JSON editor component (jsonpad's), once it's loaded; its text, and typing into it. */
  const jsonBox = async (wrapper) => {
    const native = wrapper.find('textarea.json-panel-text')
    if (native.exists()) return { text: () => native.element.value, type: (text) => native.setValue(text) }
    const editor = await vi.waitFor(() => wrapper.getComponent({ name: 'JsonEditor' }))
    return { text: () => editor.props('modelValue'), type: (text) => editor.setValue(text) }
  }

  it('draws the open widget with the first sample its match takes', () => {
    const wrapper = mountStudio()
    expect(wrapper.get('.studio-canvas [data-node-id="title"]').text()).toBe('Rail strike called off')
    wrapper.unmount()
  })

  it("picks the block clicked on the canvas, and doesn't run its action", async () => {
    const wrapper = mountStudio()
    await wrapper.get('.studio-canvas [data-node-id="summary"]').trigger('click')
    expect(wrapper.get('.props-panel-title').text()).toBe('Text · summary')
    expect(open).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it("edits a prop from the panel: the canvas draws it, and the app is handed the new widgets", async () => {
    const wrapper = mountStudio()
    await wrapper.get('.studio-canvas [data-node-id="title"]').trigger('click')
    await choose(wrapper.get('[data-prop="variant"]'), 'caption')
    expect(wrapper.get('.studio-canvas [data-node-id="title"]').classes()).toEqual(expect.arrayContaining([expect.stringMatching(/^(w-text--caption|is-caption)$/)]))
    const [widgets] = wrapper.emitted('update:widgets').at(-1)
    expect(widgets[0].root.children[0].props).toEqual({ variant: 'caption' })
    wrapper.unmount()
  })

  it('shows the widget as JSON, applies JSON typed into it, and says when what is typed is not a widget', async () => {
    const wrapper = mountStudio()
    const json = await jsonBox(wrapper)
    expect(JSON.parse(json.text())).toEqual(card)
    await json.type('{ "id": "card"')
    expect(wrapper.get('.json-panel-error').text()).not.toBe('')
    await json.type(JSON.stringify({ ...card, root: { id: 'card', type: 'Text', props: { text: 'Typed' } } }))
    expect(wrapper.get('.studio-canvas [data-widget]').text()).toBe('Typed')
    expect(wrapper.find('.json-panel-error').exists()).toBe(false)
    wrapper.unmount()
  })

  /** The issues listed: your own `.issues-list` of `.issue-row`s, each picked by its `.issue-row-node`, or pegboard's `IssueList` under the JSON, each picked whole. */
  const issues = (wrapper) => wrapper.get('.issues-list, .json-panel-issues')
  const issueRow = (wrapper) => wrapper.get('.issue-row, .json-panel-issues .issue-list-item')
  const issuePick = (wrapper) => wrapper.get('.issue-row-node, .json-panel-issues .issue-list-item')

  it('lists the issues, and picks the node one is at', async () => {
    const wrapper = mountStudio()
    expect(issues(wrapper).text()).toContain('None')
    await (await jsonBox(wrapper)).type(JSON.stringify({ ...card, root: { id: 'odd', type: 'Hologram' } }))
    expect(issueRow(wrapper).text()).toContain('Unknown block "Hologram"')
    await issuePick(wrapper).trigger('click')
    expect(wrapper.get('.props-panel-title').text()).toBe('Hologram · odd')
    wrapper.unmount()
  })
})
