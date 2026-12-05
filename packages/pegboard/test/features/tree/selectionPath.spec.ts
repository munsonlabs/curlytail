import { describe, expect, it } from 'vite-plus/test'
import { mount } from '@vue/test-utils'
import { SelectionPath } from '@/features/tree'
import { crumbsThatFit, foldPath, pathTo } from '@/features/tree/components/SelectionPath/scripts/selectionPath'
import type { Crumb } from '@/features/tree'

const NODES = [
  {
    id: 'page',
    label: 'Page',
    children: [{ id: 'header', label: 'Header', icon: 'i-lucide-panel-top', children: [{ id: 'title', label: 'Title' }] }],
  },
]
const crumbs = (...ids: string[]): Crumb[] => ids.map((id) => ({ id, label: id }))

describe('pathTo', () => {
  it('finds the way from the top to a node, each a crumb', () => {
    expect(pathTo(NODES, 'title')).toEqual([
      { id: 'page', label: 'Page', icon: undefined },
      { id: 'header', label: 'Header', icon: 'i-lucide-panel-top' },
      { id: 'title', label: 'Title', icon: undefined },
    ])
    expect(pathTo(NODES, 'missing')).toEqual([])
    expect(pathTo(NODES, undefined)).toEqual([])
  })
})

describe('foldPath', () => {
  it('keeps the top and the last, hiding the middle when there isn’t room', () => {
    const path = crumbs('a', 'b', 'c', 'd', 'e')
    expect(foldPath(path, 9)).toEqual({ start: path, hidden: [], end: [] })
    expect(foldPath(path, 4)).toEqual({ start: crumbs('a'), hidden: crumbs('b', 'c'), end: crumbs('d', 'e') })
    expect(foldPath(path, 1.5)).toEqual({ start: crumbs('a'), hidden: crumbs('b', 'c', 'd'), end: crumbs('e') })
  })
})

describe('crumbsThatFit', () => {
  it('shows every crumb whose labels fit, and folds only when they don’t', () => {
    const short = [{ label: 'Stack' }, { label: 'Stack' }, { label: 'Text' }] as Crumb[]
    expect(crumbsThatFit(short, 250)).toBe(3)
    const long = [{ label: 'Page' }, { label: 'A long section name' }, { label: 'Another long name' }, { label: 'Title' }] as Crumb[]
    expect(crumbsThatFit(long, 250)).toBe(3)
    expect(crumbsThatFit(long, Infinity)).toBe(4)
  })
})

describe('SelectionPath', () => {
  it('draws the path to the selected node, and selects a crumb clicked', async () => {
    const path = mount(SelectionPath, { props: { nodes: NODES, modelValue: 'title' } })
    const buttons = path.findAll('button')
    expect(buttons.map((button) => button.text())).toEqual(['Page', 'Header', 'Title'])
    expect(buttons[2].attributes()).toMatchObject({ 'aria-current': 'location', tabindex: '0' })
    expect(path.find('nav').attributes('aria-label')).toBe('Selection path')
    await buttons[1].trigger('click')
    expect(path.emitted('update:modelValue')).toEqual([['header']])
  })

  it('takes the path itself, and folds its middle into a menu past `max`', () => {
    const path = mount(SelectionPath, {
      props: { path: crumbs('a', 'b', 'c', 'd', 'e'), max: 3 },
      global: { stubs: { BaseDropdownMenu: { template: '<slot />' } } },
    })
    expect(path.findAll('button').map((button) => button.text() || button.attributes('aria-label'))).toEqual(['a', '3 more: b, c, d', 'e'])
  })
})
