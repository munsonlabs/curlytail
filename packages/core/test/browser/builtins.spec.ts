import { render } from 'vitest-browser-vue'
import { describe, expect, it } from 'vite-plus/test'
import { userEvent } from 'vite-plus/test/browser'
import { h } from 'vue'
import { Widget, createKit } from '@curlytail/core'
import type { TreeNode } from '@curlytail/core'
import { carouselBlock } from '@curlytail/core/carousel'

const kit = createKit({ blocks: [carouselBlock] })

const tile = (id: string): TreeNode => ({
  id,
  type: 'Box',
  style: { height: '60px' },
  children: [{ id: `${id}-name`, type: 'Text', props: { text: id } }],
})

const drawAt = (width: number, root: TreeNode) =>
  render({ render: () => h('div', { style: `width: ${width}px` }, [h(Widget, { kit, definition: { version: 2, id: 'test', root } })]) })

// The number of distinct places its children start across.
const columnsOf = (grid: Element) => new Set([...grid.children].map((child) => Math.round(child.getBoundingClientRect().left))).size

describe('the built-in containers, in a browser', () => {
  it('draw a node at the size it’s given, its padding inside it', async () => {
    const padded: TreeNode = { id: 'padded', type: 'Box', style: { minHeight: '100px', padding: '16px' } }
    const screen = await drawAt(320, padded)
    expect(screen.container.querySelector('[data-node-id="padded"]')!.getBoundingClientRect().height).toBe(100)
  })

  it('lay a Grid’s children in as many columns of a minimum width as fit each width', async () => {
    const grid: TreeNode = { id: 'grid', type: 'Grid', props: { minWidth: '150px', gap: '0px' }, children: ['a', 'b', 'c', 'd'].map(tile) }
    const wide = await drawAt(640, grid)
    expect(columnsOf(wide.container.querySelector('.w-grid')!)).toBe(4)
    await wide.unmount()
    const narrow = await drawAt(320, grid)
    expect(columnsOf(narrow.container.querySelector('.w-grid')!)).toBe(2)
  })

  it('lay a Repeat’s items in a Grid’s columns', async () => {
    const definition = {
      version: 2,
      id: 'list',
      root: {
        id: 'grid',
        type: 'Grid',
        props: { columns: 3 },
        children: [{ id: 'each', type: 'Repeat', bind: { items: 'app.items' }, children: [{ id: 'name', type: 'Text', bind: { text: 'item' } }] }],
      },
    }
    const app = { id: 'app', fields: { items: { type: 'list' as const } }, setup: () => ({ items: ['a', 'b', 'c'] }) }
    const screen = await render(Widget, { props: { kit: createKit({ sources: [app], blocks: [carouselBlock] }), definition } })
    const lefts = [...screen.container.querySelectorAll('.w-text')].map((text) => text.getBoundingClientRect().left)
    expect(new Set(lefts).size).toBe(3)
  })

  it('scroll a Carousel by a slide with its arrows, its dots showing where it is', async () => {
    const carousel: TreeNode = {
      id: 'row',
      type: 'Carousel',
      props: { arrows: true, dots: true, snap: false, itemWidth: '200px', gap: '0px' },
      children: ['a', 'b', 'c', 'd'].map(tile),
    }
    const screen = await drawAt(300, carousel)
    const row = screen.container.querySelector<HTMLElement>('.w-carousel-row')!
    const dots = screen.getByRole('button', { name: /^Slide/ })
    await expect.poll(() => dots.elements().length).toBe(4)
    expect(screen.getByRole('button', { name: 'Slide 1 of 4' }).element().getAttribute('aria-current')).toBe('true')
    await expect.element(screen.getByRole('button', { name: 'Previous' })).toBeDisabled()

    const slide = row.firstElementChild!.getBoundingClientRect().width
    await screen.getByRole('button', { name: 'Next' }).click()
    await expect.poll(() => row.scrollLeft).toBe(slide)
    await expect.element(screen.getByRole('button', { name: 'Slide 2 of 4' })).toHaveAttribute('aria-current', 'true')

    await screen.getByRole('button', { name: 'Slide 4 of 4' }).click()
    await expect.poll(() => row.scrollLeft).toBe(row.scrollWidth - row.clientWidth)
    await expect.element(screen.getByRole('button', { name: 'Slide 4 of 4' })).toHaveAttribute('aria-current', 'true')
    await expect.element(screen.getByRole('button', { name: 'Next' })).toBeDisabled()
  })

  it('draw a Carousel’s Repeat items as its slides', async () => {
    const app = { id: 'app', fields: { items: { type: 'list' as const } }, setup: () => ({ items: ['a', 'b', 'c'] }) }
    const definition = {
      version: 2,
      id: 'list',
      root: {
        id: 'row',
        type: 'Carousel',
        props: { dots: true },
        children: [{ id: 'each', type: 'Repeat', bind: { items: 'app.items' }, children: [{ id: 'name', type: 'Text', bind: { text: 'item' } }] }],
      },
    }
    const screen = await render(Widget, { props: { kit: createKit({ sources: [app], blocks: [carouselBlock] }), definition } })
    await expect.poll(() => screen.getByRole('button', { name: /^Slide/ }).elements().length).toBe(3)
  })
})

describe('a tappable card, in a browser', () => {
  it('is reached with Tab and opened with Enter or Space, a button inside it pressed on its own', async () => {
    let opened = 0
    const app = { id: 'app', fields: { open: { type: 'action' as const } }, setup: () => ({ open: () => opened++ }) }
    const save: TreeNode = { id: 'save', type: 'Button', props: { label: 'Save' }, on: { click: 'app.open' } }
    const root: TreeNode = {
      id: 'story',
      type: 'Card',
      on: { click: 'app.open' },
      children: [{ id: 'title', type: 'Text', props: { text: 'Harbour' } }, save],
    }
    await render(Widget, { props: { kit: createKit({ sources: [app] }), definition: { version: 2, id: 'test', root } } })
    await userEvent.keyboard('{Tab}')
    expect(document.activeElement?.getAttribute('data-node-id')).toBe('story')
    await userEvent.keyboard('{Enter} ')
    // Focused by hand: WebKit's Tab passes over buttons unless the reader's asked it not to.
    document.querySelector<HTMLElement>('[data-node-id="save"]')!.focus()
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => opened).toBe(3)
  })
})
