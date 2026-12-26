import { render } from 'vitest-browser-vue'
import { describe, expect, it } from 'vite-plus/test'
import { Widget } from '@curlytail/core'
import { actionButton, card, header, mediaCard, product, shopKit, usingMediaCard } from '../components/fixtures'

describe('components, in a browser', () => {
  it('draw each use with its props, laid out as the use, a Slot’s children inside, and a tap running what it was given', async () => {
    const { kit, shop } = shopKit()
    const screen = await render(Widget, { props: { kit, definitions: [header, actionButton, card], data: product } })
    const head = screen.container.querySelector<HTMLElement>('[data-node-id="head"]')!
    expect(getComputedStyle(head).display).toBe('flex')
    expect(head.innerText.split('\n').filter(Boolean)).toEqual(['DefinitionOf', 'Teapot', '£24'])
    await screen.getByRole('button', { name: 'Buy' }).click()
    expect(shop.add).toHaveBeenCalledWith(product.related)
  })
})

describe('a component’s variants, in a browser', () => {
  it('are picked by the width of the use’s own root, not the page’s', async () => {
    const { kit } = shopKit()
    const at = (width: number) =>
      render(Widget, { props: { kit, definitions: [mediaCard, usingMediaCard()], data: {} }, attrs: { style: `width: ${width}px` } })
    const narrow = (await at(300)).container.querySelector<HTMLElement>('[data-node-id="use"]')!
    const wide = (await at(520)).container.querySelector<HTMLElement>('[data-node-id="use"]')!
    await expect.poll(() => wide.dataset.componentVariant).toBe('wide')
    expect(getComputedStyle(wide).flexDirection).toBe('row')
    expect(narrow.dataset.componentVariant).toBe('base')
    expect(getComputedStyle(narrow).flexDirection).toBe('column')
  })
})
