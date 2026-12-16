import { render } from 'vitest-browser-vue'
import { describe, expect, it } from 'vitest'
import { Widget } from '@curlytail/core'
import { actionButton, card, header, product, shopKit } from '../components/fixtures'

describe('components, in a browser', () => {
  it('draw each use with its props, laid out as the use, a Slot’s children inside, and a tap running what it was given', async () => {
    const { kit, shop } = shopKit()
    const screen = render(Widget, { props: { kit, definitions: [header, actionButton, card], data: product } })
    const head = screen.container.querySelector<HTMLElement>('[data-node-id="head"]')!
    expect(getComputedStyle(head).display).toBe('flex')
    expect(head.innerText.split('\n').filter(Boolean)).toEqual(['Featured', 'Teapot', '£24'])
    await screen.getByRole('button', { name: 'Buy' }).click()
    expect(shop.add).toHaveBeenCalledWith(product.related)
  })
})
