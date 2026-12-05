import { describe, expect, it } from 'vite-plus/test'
import { mount } from '@vue/test-utils'
import { nextTick, type Component } from 'vue'
import { LayerTree, ancestorsOf, keyAction, landingPosition, moveNode, moveTo, stepMove, treeRows } from '@/features/tree'
import type { PlainNode, TreeAccessors, TreeId, TreeRow } from '@/features/tree'

interface Keyed {
  key: number
  name: string
  kids?: Keyed[]
}

const NODES: PlainNode[] = [
  {
    id: 'page',
    label: 'Page',
    children: [
      { id: 'header', label: 'Header', children: [{ id: 'logo', label: 'Logo' }] },
      { id: 'hero', label: 'Hero' },
      { id: 'footer', label: 'Footer' },
    ],
  },
]
const row = (rows: TreeRow[], id: TreeId) => rows.find((each) => each.id === id)!

describe('treeRows', () => {
  it('lists the nodes depth first, each saying where it is', () => {
    const rows = treeRows(NODES)
    expect(rows.map((each) => each.id)).toEqual(['page', 'header', 'logo', 'hero', 'footer'])
    expect(row(rows, 'hero')).toMatchObject({ depth: 1, parent: 'page', index: 1, siblingCount: 3, childCount: 0, expanded: false })
    expect(row(rows, 'page')).toMatchObject({ depth: 0, parent: null, childCount: 3, expanded: true })
  })
  it('leaves out what’s inside a collapsed node', () => {
    const rows = treeRows(NODES, { collapsed: new Set(['header']) })
    expect(rows.map((each) => each.id)).toEqual(['page', 'header', 'hero', 'footer'])
    expect(row(rows, 'header').expanded).toBe(false)
  })
  it('reads nodes of any shape through its accessors', () => {
    const accessors: TreeAccessors<Keyed> = {
      idOf: (node) => node.key,
      labelOf: (node) => node.name,
      iconOf: () => 'i-lucide-box',
      childrenOf: (node) => node.kids ?? [],
    }
    const rows = treeRows([{ key: 1, name: 'One', kids: [{ key: 2, name: 'Two' }] }], { accessors })
    expect(rows.map(({ id, label, icon, depth }) => ({ id, label, icon, depth }))).toEqual([
      { id: 1, label: 'One', icon: 'i-lucide-box', depth: 0 },
      { id: 2, label: 'Two', icon: 'i-lucide-box', depth: 1 },
    ])
  })
})

describe('ancestorsOf', () => {
  it('names the nodes a node is inside, outermost first, and nothing for one that isn’t there', () => {
    expect(ancestorsOf(NODES, 'logo')).toEqual(['page', 'header'])
    expect(ancestorsOf(NODES, 'page')).toEqual([])
    expect(ancestorsOf(NODES, 'nowhere')).toBeUndefined()
  })
})

describe('landingPosition', () => {
  it('is inside in the middle half of a row that takes children, before or after at its ends', () => {
    expect([0.1, 0.5, 0.9].map((fraction) => landingPosition(fraction, true))).toEqual(['before', 'inside', 'after'])
  })
  it('is only before or after on a row that doesn’t', () => {
    expect([0.1, 0.5, 0.9].map((fraction) => landingPosition(fraction, false))).toEqual(['before', 'after', 'after'])
  })
})

describe('moveTo', () => {
  const rows = treeRows(NODES)
  it('counts the place once the node’s taken out of its own parent', () => {
    expect(moveTo(row(rows, 'header'), row(rows, 'footer'), 'after')).toEqual({ id: 'header', parent: 'page', index: 2 })
    expect(moveTo(row(rows, 'footer'), row(rows, 'header'), 'before')).toEqual({ id: 'footer', parent: 'page', index: 0 })
  })
  it('puts a node inside another at its end, and after an open one at its start', () => {
    expect(moveTo(row(rows, 'hero'), row(rows, 'header'), 'inside')).toEqual({ id: 'hero', parent: 'header', index: 1 })
    expect(moveTo(row(rows, 'hero'), row(rows, 'header'), 'after')).toEqual({ id: 'hero', parent: 'header', index: 0 })
  })
  it('is nothing where the node already is', () => {
    expect(moveTo(row(rows, 'hero'), row(rows, 'footer'), 'before')).toBeUndefined()
    expect(moveTo(row(rows, 'hero'), row(rows, 'logo'), 'after')).toEqual({ id: 'hero', parent: 'header', index: 1 })
  })
})

describe('stepMove', () => {
  const rows = treeRows(NODES)
  it('moves a node up and down past its siblings, and no further', () => {
    expect(stepMove(rows, row(rows, 'hero'), 'up')).toEqual({ id: 'hero', parent: 'page', index: 0 })
    expect(stepMove(rows, row(rows, 'hero'), 'down')).toEqual({ id: 'hero', parent: 'page', index: 2 })
    expect(stepMove(rows, row(rows, 'header'), 'up')).toBeUndefined()
    expect(stepMove(rows, row(rows, 'footer'), 'down')).toBeUndefined()
  })
  it('moves a node into the end of the sibling above, when it takes children, and out after its parent', () => {
    expect(stepMove(rows, row(rows, 'hero'), 'in')).toEqual({ id: 'hero', parent: 'header', index: 1 })
    expect(stepMove(rows, row(rows, 'hero'), 'in', () => false)).toBeUndefined()
    expect(stepMove(rows, row(rows, 'logo'), 'out')).toEqual({ id: 'logo', parent: 'page', index: 1 })
    expect(stepMove(rows, row(rows, 'page'), 'out')).toBeUndefined()
  })
})

describe('moveNode', () => {
  it('makes a move in nodes shaped { id, children }, leaving the old tree be', () => {
    const moved = moveNode(NODES, { id: 'logo', parent: 'page', index: 0 })
    expect(treeRows(moved).map((each) => `${each.depth}${each.id}`)).toEqual(['0page', '1logo', '1header', '1hero', '1footer'])
    expect(treeRows(NODES).map((each) => each.id)).toEqual(['page', 'header', 'logo', 'hero', 'footer'])
    expect(moveNode(NODES, { id: 'page', parent: null, index: 0 })).toEqual(NODES)
  })
  it('throws for a node that isn’t there, which is a mistake in the code', () => {
    expect(() => moveNode(NODES, { id: 'nowhere', parent: null, index: 0 })).toThrow('[pegboard]')
  })
})

describe('keyAction', () => {
  const rows = treeRows(NODES, { collapsed: new Set(['header']) })
  it('steps up and down the rows shown, and to the first and the last', () => {
    expect(keyAction(rows, 'header', { key: 'ArrowDown' })).toEqual({ select: 'hero' })
    expect(keyAction(rows, 'header', { key: 'ArrowUp' })).toEqual({ select: 'page' })
    expect(keyAction(rows, 'page', { key: 'ArrowUp' })).toBeUndefined()
    expect(keyAction(rows, 'hero', { key: 'End' })).toEqual({ select: 'footer' })
  })
  it('opens a row, then steps in; closes it, then steps out', () => {
    expect(keyAction(rows, 'header', { key: 'ArrowRight' })).toEqual({ expand: 'header' })
    expect(keyAction(rows, 'page', { key: 'ArrowRight' })).toEqual({ select: 'header' })
    expect(keyAction(rows, 'page', { key: 'ArrowLeft' })).toEqual({ collapse: 'page' })
    expect(keyAction(rows, 'hero', { key: 'ArrowLeft' })).toEqual({ select: 'page' })
  })
  it('moves the row with Alt, and leaves ⌘ and Ctrl to others', () => {
    expect(keyAction(rows, 'hero', { key: 'ArrowUp', altKey: true })).toEqual({ move: 'up' })
    expect(keyAction(rows, 'hero', { key: 'ArrowLeft', altKey: true })).toEqual({ move: 'out' })
    expect(keyAction(rows, 'hero', { key: 'ArrowUp', metaKey: true })).toBeUndefined()
  })
})

describe('LayerTree', () => {
  // As `Component`: `vp check` reads a .vue through its shim, which has no props to set later.
  const mountTree = (props: Record<string, unknown> = {}) =>
    mount(LayerTree as Component, { props: { nodes: NODES, ...props }, attachTo: document.body })

  it('draws a row for each node shown, as a tree a screen reader can read', () => {
    const wrapper = mountTree({ collapsed: ['header'] })
    expect(wrapper.attributes()).toMatchObject({ role: 'tree', 'aria-label': 'Layers' })
    expect(wrapper.findAll('[role="treeitem"]').map((each) => each.text())).toEqual(['Page', 'Header', 'Hero', 'Footer'])
    expect(wrapper.find('[data-tree-id="header"]').attributes()).toMatchObject({ 'aria-level': '2', 'aria-expanded': 'false' })
    wrapper.unmount()
  })

  it('selects a row clicked, and opens and closes one by its chevron', async () => {
    const wrapper = mountTree()
    await wrapper.find('[data-tree-id="hero"]').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([['hero']])
    await wrapper.find('[data-tree-id="header"] button').trigger('click')
    expect(wrapper.emitted('update:collapsed')).toEqual([[['header']]])
    wrapper.unmount()
  })

  it('moves the selected row with Alt and the arrows, and steps with the arrows alone', async () => {
    const wrapper = mountTree({ modelValue: 'hero' })
    const hero = wrapper.find('[data-tree-id="hero"]')
    await hero.trigger('keydown', { key: 'ArrowUp', altKey: true })
    expect(wrapper.emitted('move')).toEqual([[{ id: 'hero', parent: 'page', index: 0 }]])
    await hero.trigger('keydown', { key: 'ArrowDown' })
    expect(wrapper.emitted('update:modelValue')).toEqual([['footer']])
    wrapper.unmount()
  })

  it('moves nothing that can’t be moved', async () => {
    const wrapper = mountTree({ modelValue: 'hero', canMove: () => false })
    await wrapper.find('[data-tree-id="hero"]').trigger('keydown', { key: 'ArrowUp', altKey: true })
    expect(wrapper.emitted('move')).toBeUndefined()
    wrapper.unmount()
  })

  it('renames a row double-clicked, when it may, keeping it on Enter and not on Escape', async () => {
    const wrapper = mountTree({ renamable: true })
    await wrapper.find('[data-tree-id="hero"] .layer-tree-row-label').trigger('dblclick')
    const input = wrapper.find('input')
    await input.setValue('Hero image')
    await input.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('rename')).toEqual([[{ id: 'hero', label: 'Hero image' }]])

    await wrapper.find('[data-tree-id="footer"]').trigger('keydown', { key: 'F2' })
    await wrapper.find('input').setValue('Foot')
    await wrapper.find('input').trigger('keydown', { key: 'Escape' })
    await nextTick()
    expect(wrapper.find('input').exists()).toBe(false)
    expect(wrapper.emitted('rename')).toHaveLength(1)
    wrapper.unmount()
  })

  it('doesn’t rename unless it may', async () => {
    const wrapper = mountTree()
    await wrapper.find('[data-tree-id="hero"] .layer-tree-row-label').trigger('dblclick')
    expect(wrapper.find('input').exists()).toBe(false)
    wrapper.unmount()
  })

  it('opens the way to a node selected inside a closed one', async () => {
    const wrapper = mountTree({ collapsed: ['header'], 'onUpdate:collapsed': (value: TreeId[]) => wrapper.setProps({ collapsed: value }) })
    await wrapper.setProps({ modelValue: 'logo' })
    expect(wrapper.find('[data-tree-id="logo"]').exists()).toBe(true)
    wrapper.unmount()
  })

  it('draws a row’s label and actions from its slots', () => {
    const wrapper = mount(LayerTree, {
      props: { nodes: [{ id: 'a', label: 'A' }] },
      slots: { label: '<template #label="{ node }">{{ node.label }}!</template>', actions: '<template #actions><button>Hide</button></template>' },
    })
    expect(wrapper.find('[data-tree-id="a"]').text()).toBe('A!Hide')
  })
})
