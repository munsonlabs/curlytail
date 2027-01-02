import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { defineComponent, h, nextTick, reactive } from 'vue'
import { Widget, createKit } from '@curlytail/core'
import type { Definition } from '@curlytail/core'
import { shadowedWidgets, validateDefinition, withComponents } from '@curlytail/core/editing'
import { matchDefinition } from '@curlytail/core/definitions'
import { actionButton, card, header, product, shopKit } from './fixtures'

const library = [header, actionButton, card]

const drawn = (definitions: Definition[] = library, data: unknown = product) => {
  const { kit, shop } = shopKit()
  return { wrapper: mount(Widget, { props: { kit, definitions, data } }), shop }
}

afterEach(() => vi.restoreAllMocks())

describe('a component', () => {
  it('draws for each use with the props it gave, set or bound, which its nodes read as props', () => {
    const { wrapper } = drawn()
    const head = wrapper.get('[data-node-id="head"]')
    expect(head.get('[data-nested-node-id="kicker"]').text()).toBe('DefinitionOf')
    expect(head.get('[data-nested-node-id="title"]').text()).toBe('Teapot')
  })

  it('gives a prop the use leaves out its default, and hides what reads one with none', () => {
    const plain = { ...card, root: { id: 'head', type: 'section-header' } }
    const { wrapper } = drawn([header, plain])
    expect(wrapper.get('[data-nested-node-id="title"]').text()).toBe('Section')
    expect(wrapper.find('[data-nested-node-id="kicker"]').exists()).toBe(false)
  })

  it('follows what its use is bound to', async () => {
    const live = reactive({ ...product })
    const { wrapper } = drawn(library, live)
    live.title = 'Big teapot'
    await nextTick()
    expect(wrapper.get('[data-nested-node-id="title"]').text()).toBe('Big teapot')
  })

  it('draws no wrapper: its root is the use’s element, with the use’s id', () => {
    const { wrapper } = drawn()
    const head = wrapper.get('[data-node-id="head"]')
    expect(head.attributes('data-nested-node-id')).toBe('root')
    expect(head.classes()).toContain('w-stack')
    expect(head.element.parentElement!.getAttribute('data-node-id')).toBe('card')
  })

  it('sets its own vars on its root, so its nodes read them over the widget’s', () => {
    const roomy = { ...header, vars: { gap: '0px', 'card-padding': '4px' } }
    const { wrapper } = drawn([roomy, actionButton, card])
    const head = wrapper.get('[data-node-id="head"]').element as HTMLElement
    expect(head.style.getPropertyValue('--w-card-padding')).toBe('4px')
    expect(head.style.getPropertyValue('--w-gap')).toBe('0px')
  })

  it('leaves out a var of its own that would load something', () => {
    const tracking = { ...header, vars: { 'card-bg': 'url(https://example.com/pixel.gif)', gap: '0px' } }
    const head = drawn([tracking, actionButton, card]).wrapper.get('[data-node-id="head"]').element as HTMLElement
    expect(head.style.getPropertyValue('--w-card-bg')).toBe('')
    expect(head.style.getPropertyValue('--w-gap')).toBe('0px')
  })

  it('takes its use’s click on its root, and runs an action it was given with what it was given', async () => {
    const tappable = { ...card, root: { id: 'head', type: 'section-header', on: { click: 'shop.open' } } }
    const { wrapper, shop } = drawn([header, tappable])
    await wrapper.get('[data-node-id="head"]').trigger('click')
    expect(shop.open).toHaveBeenCalledTimes(1)

    const buying = drawn()
    await buying.wrapper.get('[data-nested-node-id="button"]').trigger('click')
    expect(buying.shop.add).toHaveBeenCalledWith(product.related)
  })

  it('marks its own nodes nested, so an editor selects the use, and its Slot’s children as the widget’s own', () => {
    const { wrapper } = drawn()
    expect(wrapper.find('[data-node-id="title"]').exists()).toBe(false)
    expect(wrapper.get('[data-node-id="head"] [data-node-id="price"]').text()).toBe('£24')
  })

  it('puts a use’s children in the Slot their slot names, the rest in the one without a name', () => {
    const frame: Definition = {
      version: 2,
      kind: 'component',
      id: 'frame',
      root: {
        id: 'box',
        type: 'Stack',
        children: [
          { id: 'top', type: 'Stack', children: [{ id: 'header-slot', type: 'Slot', props: { name: 'header' } }] },
          { id: 'middle', type: 'Stack', children: [{ id: 'body-slot', type: 'Slot' }] },
        ],
      },
    }
    const framed: Definition = {
      version: 2,
      id: 'framed',
      root: {
        id: 'use',
        type: 'frame',
        children: [
          { id: 'title', type: 'Text', slot: 'header', bind: { text: 'product.title' } },
          { id: 'price', type: 'Text', bind: { text: 'product.price' } },
        ],
      },
    }
    const { wrapper } = drawn([frame, framed])
    expect(wrapper.get('[data-nested-node-id="top"] [data-node-id="title"]').text()).toBe('Teapot')
    expect(wrapper.get('[data-nested-node-id="middle"] [data-node-id="price"]').text()).toBe('£24')
  })

  it('draws its Slot without Vue warning of attributes it has nowhere to put', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    drawn()
    expect(warn).not.toHaveBeenCalled()
  })

  it('stops drawing inside itself', () => {
    const loop = { ...header, root: { id: 'root', type: 'Stack', children: [{ id: 'again', type: 'section-header' }] } }
    const { wrapper } = drawn([loop, { ...card, root: { id: 'head', type: 'section-header' } }])
    expect(wrapper.find('[data-nested-node-id="again"]').exists()).toBe(false)
    expect(wrapper.find('[data-node-id="head"]').exists()).toBe(true)
  })

  it('is never picked for data, nor shadows a widget', () => {
    expect(matchDefinition(product, [header, card])).toBe(card)
    expect(shadowedWidgets([header, card]).size).toBe(0)
  })
})

describe('withComponents', () => {
  it('makes a kit with each component a block, and the Slot, to draw one definition with', () => {
    const { kit } = shopKit()
    const wrapper = mount(Widget, { props: { kit: withComponents(kit, library), definition: card, data: product } })
    expect(wrapper.get('[data-node-id="head"] [data-nested-node-id="title"]').text()).toBe('Teapot')
    expect(withComponents(kit, library).blocks).toMatchObject({
      'section-header': { container: true },
      'action-button': { container: false },
      Slot: {},
    })
  })

  it('lets a kit’s block and the Slot win over a component of the same name, and the first of two with one id', () => {
    const Sticker = defineComponent({ setup: () => () => h('span', 'Sticker') })
    const kit = createKit({ blocks: [{ type: 'Sticker', container: false, props: {}, component: Sticker }] })
    const named = (id: string): Definition => ({ ...header, id })
    const blocks = withComponents(kit, [named('Sticker'), named('Slot'), named('twice'), { ...named('twice'), props: {} }]).blocks
    expect(blocks.Sticker).toBe(kit.blocks.Sticker)
    expect(blocks.Slot!.props).toEqual({ name: { type: 'string', default: '' } })
    expect(Object.keys(blocks.twice!.props)).toEqual(['title', 'kicker'])
  })

  it('gives the kit itself back with none, and the same kit while its components are the same', () => {
    const { kit } = shopKit()
    expect(withComponents(kit, [card])).toBe(kit)
    expect(withComponents(kit, library)).toBe(withComponents(kit, [...library]))
  })

  it('checks a component’s nodes, reading its props, and a widget using it', () => {
    const { kit } = shopKit()
    const withThem = withComponents(kit, library)
    expect([validateDefinition(withThem, header), validateDefinition(withThem, actionButton), validateDefinition(withThem, card)]).toEqual([
      [],
      [],
      [],
    ])
    const reading = { ...header, root: { id: 'missing', type: 'Text', bind: { text: 'props.missing' } } }
    expect(validateDefinition(withThem, reading).map((problem) => problem.message)).toEqual(['"props.missing" isn\'t in scope'])
  })
})
