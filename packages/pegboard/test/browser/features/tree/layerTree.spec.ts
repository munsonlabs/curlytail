import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h, ref } from 'vue'
import { dragSource } from '@/features/drag'
import { LayerTree, landingPosition, moveNode, treeRows } from '@/features/tree'
import { mountInApp } from '../../mount'
import type { DragItem, DropPosition } from '@/features/drag'
import type { PlainNode, TreeDrop, TreeId, TreeMove } from '@/features/tree'

async function mountTree() {
  const nodes = ref<PlainNode[]>([
    {
      id: 'page',
      label: 'Page',
      children: [
        { id: 'header', label: 'Header', children: [{ id: 'logo', label: 'Logo' }] },
        { id: 'hero', label: 'Hero' },
        { id: 'footer', label: 'Footer' },
      ],
    },
  ])
  const selected = ref<TreeId>()
  await mountInApp(() =>
    h('div', { style: 'width: 240px' }, [
      h(LayerTree, {
        nodes: nodes.value,
        modelValue: selected.value,
        'onUpdate:modelValue': (id?: TreeId) => (selected.value = id),
        canNest: (node: unknown) => !!(node as PlainNode).children,
        onMove: (move: TreeMove) => (nodes.value = moveNode(nodes.value, move)),
      }),
    ]),
  )
  const order = () => treeRows(nodes.value).map((row) => `${row.depth}${row.id}`)
  return { order, selected }
}

const rowOf = (id: string) => page.elementLocator(document.querySelector(`[data-tree-id="${id}"]`)!)

describe('LayerTree, a row dragged', () => {
  it('moves before the row it’s let go at the top of', async () => {
    const { order, selected } = await mountTree()
    await expect.element(page.getByText('Footer')).toBeVisible()
    await userEvent.dragAndDrop(rowOf('footer'), rowOf('header'), { targetPosition: { x: 60, y: 2 }, steps: 10 })
    await expect.poll(order).toEqual(['0page', '1footer', '1header', '2logo', '1hero'])
    expect(selected.value).toBe('footer')
  })

  it('moves inside a row that takes children, let go over its middle', async () => {
    const { order } = await mountTree()
    await expect.element(page.getByText('Hero')).toBeVisible()
    await userEvent.dragAndDrop(rowOf('hero'), rowOf('header'), { steps: 10 })
    await expect.poll(order).toEqual(['0page', '1header', '2logo', '2hero', '1footer'])
  })

  it('stays where it was let go inside itself', async () => {
    const { order } = await mountTree()
    await expect.element(page.getByText('Logo')).toBeVisible()
    await userEvent.dragAndDrop(rowOf('header'), rowOf('logo'), { steps: 10 })
    expect(order()).toEqual(['0page', '1header', '2logo', '1hero', '1footer'])
  })
})

describe('LayerTree, with the keys', () => {
  it('steps to a row with the arrows and moves it with Alt', async () => {
    const { order, selected } = await mountTree()
    await rowOf('hero').click()
    await userEvent.keyboard('{ArrowDown}')
    expect(selected.value).toBe('footer')
    await userEvent.keyboard('{Alt>}{ArrowUp}{/Alt}')
    await expect.poll(order).toEqual(['0page', '1header', '2logo', '1footer', '1hero'])
    await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}')
    await expect.poll(order).toEqual(['0page', '1header', '2logo', '2footer', '1hero'])
    expect(document.activeElement?.getAttribute('data-tree-id')).toBe('footer')
  })
})

describe('LayerTree, its drops shared', () => {
  async function mountShared() {
    const drops: TreeDrop[] = []
    const nodes: PlainNode[] = [
      {
        id: 'page',
        label: 'Page',
        children: [
          { id: 'hero', label: 'Hero' },
          { id: 'footer', label: 'Footer', children: [] },
        ],
      },
    ]
    const landingOf = (item: DragItem, node: unknown, fraction: number): DropPosition | undefined =>
      (item.tile || item.row) && item.row !== (node as PlainNode).id ? landingPosition(fraction, !!(node as PlainNode).children) : undefined
    await mountInApp(() =>
      h('div', { style: 'width: 240px' }, [
        h('button', { 'data-tile': '', ref: (element) => element && vDragOn(element as HTMLElement) }, 'Tile'),
        h(LayerTree, {
          nodes,
          itemOf: (node: unknown) => ({ row: (node as PlainNode).id }),
          landingOf,
          onDrop: (drop: TreeDrop) => drops.push(drop),
        }),
      ]),
    )
    return drops
  }
  const stops: (() => void)[] = []
  const tiles = new WeakSet<HTMLElement>()
  // A ref is set again on every render: the tile's made draggable once.
  const vDragOn = (element: HTMLElement) => {
    if (tiles.has(element)) return
    tiles.add(element)
    stops.push(dragSource(element, { item: () => ({ tile: 'Note' }) }))
  }

  it('takes something dragged from outside it, saying where it landed', async () => {
    const drops = await mountShared()
    await expect.element(page.getByText('Footer')).toBeVisible()
    await userEvent.dragAndDrop(page.elementLocator(document.querySelector('[data-tile]')!), rowOf('footer'), { steps: 10 })
    await expect.poll(() => drops).toEqual([{ item: { tile: 'Note' }, id: 'footer', position: 'inside' }])
    stops.forEach((stop) => stop())
  })

  it('gives a row dragged what itemOf says it carries, and moves nothing itself', async () => {
    const drops = await mountShared()
    await expect.element(page.getByText('Hero')).toBeVisible()
    await userEvent.dragAndDrop(rowOf('hero'), rowOf('footer'), { steps: 10 })
    await expect.poll(() => drops).toEqual([{ item: { row: 'hero' }, id: 'footer', position: 'inside' }])
    expect(document.querySelectorAll('[data-tree-id]')[1]?.getAttribute('data-tree-id')).toBe('hero')
  })
})
