import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h, ref } from 'vue'
import { LayerTree, moveNode, treeRows } from '@/features/tree'
import { mountInApp } from '../../mount'
import type { PlainNode, TreeId, TreeMove } from '@/features/tree'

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
