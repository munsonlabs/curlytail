import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { Widget, createKit, tokens } from '@curlytail/core'
import type { Definition, TreeNode } from '@curlytail/core'
import { validateDefinition, walk, withComponents } from '@curlytail/core/editing'
import { starterComponents } from '@curlytail/core/starter'

const product = {
  title: 'Teapot',
  summary: 'Holds six cups.',
  image: 'https://example.com/teapot.jpg',
  price: '£24',
  tags: [{ text: 'Gift' }, { text: 'Bestseller' }],
}
const kit = createKit({
  sources: [
    {
      id: 'product',
      fields: {
        title: { type: 'string' },
        summary: { type: 'string' },
        image: { type: 'string' },
        price: { type: 'string' },
        tags: { type: 'list' },
      },
      setup: ({ data }) => data,
    },
  ],
})

const showcase: Definition = {
  version: 2,
  id: 'showcase',
  root: {
    id: 'band',
    type: 'band',
    props: { title: 'Picked for you' },
    children: [
      {
        id: 'card',
        type: 'media-card',
        props: { eyebrow: 'Kitchen', imageAlt: 'A teapot' },
        bind: { title: 'product.title', summary: 'product.summary', image: 'product.image' },
        children: [
          { id: 'tags', type: 'chips', props: { tone: 'alert' }, bind: { items: 'product.tags' } },
          {
            id: 'meta',
            type: 'meta-row',
            children: [
              { id: 'when', type: 'date-tile', props: { date: '2026-11-16T10:00:00Z' } },
              { id: 'price', type: 'Text', bind: { text: 'product.price' } },
              { id: 'add', type: 'Button', slot: 'end', props: { label: 'Add' } },
            ],
          },
        ],
      },
    ],
  },
}

const knownTokens = new Set(tokens.map((token) => `--w-${token.name}`))
const valuesIn = (node: TreeNode): string[] =>
  [...Object.values(node.style ?? {}), ...Object.values(node.props ?? {})].filter((value) => typeof value === 'string')

describe('the starter components', () => {
  it('check with any kit, one with no sources at all', () => {
    expect(starterComponents.map((component) => component.id)).toEqual(['media-card', 'meta-row', 'chips', 'date-tile', 'band'])
    for (const component of starterComponents)
      expect(validateDefinition(withComponents(createKit(), starterComponents), component), component.id).toEqual([])
  })

  it('read only Curlytail’s tokens, never a colour of their own', () => {
    for (const component of starterComponents)
      walk(component.root, (node) => {
        for (const value of valuesIn(node)) {
          expect(value, `${component.id} ${node.id}`).not.toMatch(/#[0-9a-f]{3,8}\b|rgb|hsl/i)
          for (const [name] of value.matchAll(/--w-[a-z0-9-]+/g)) expect(knownTokens, `${component.id} ${node.id}`).toContain(name)
        }
      })
  })

  it('draw a widget given its data as props, what it gives them in their slots', () => {
    expect(validateDefinition(withComponents(kit, starterComponents), showcase)).toEqual([])
    const wrapper = mount(Widget, { props: { kit, definitions: [...starterComponents, showcase], definition: showcase, data: product } })
    expect(wrapper.get('[data-nested-node-id="band-title"]').text()).toBe('Picked for you')
    expect(wrapper.get('[data-nested-node-id="title"]').text()).toBe('Teapot')
    expect(wrapper.get('[data-nested-node-id="eyebrow"]').text()).toBe('Kitchen')
    expect(wrapper.findAll('.w-badge').map((chip) => chip.text())).toEqual(['Gift', 'Bestseller'])
    expect(wrapper.get('.w-badge').classes()).toContain('is-alert')
    expect(wrapper.get('[data-nested-node-id="start"] [data-node-id="price"]').text()).toBe('£24')
    expect(wrapper.find('[data-nested-node-id="end"] [data-node-id="add"]').exists()).toBe(true)
    expect(wrapper.get('[data-nested-node-id="month"]').text()).toBe(
      new Intl.DateTimeFormat(undefined, { month: 'short' }).format(new Date('2026-11-16T10:00:00Z')),
    )
  })
})
