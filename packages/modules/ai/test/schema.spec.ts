import { describe, expect, it } from 'vite-plus/test'
import { createEditSchema, createWidgetsSchema } from '@curlytail/ai/requests'
import { kit } from './fixtures'

type Node = {
  properties: {
    type: { const: string }
    props: { properties: Record<string, unknown> }
    bind: { properties: Record<string, unknown> }
    bindStyle: unknown
  }
}

const nodesOf = (schema: { $defs: { node: { anyOf: unknown[] } } }) => schema.$defs.node.anyOf as Node[]

describe('the schema a model answers in', () => {
  it('lists only the kit’s blocks, each with only its own props', () => {
    const nodes = nodesOf(createEditSchema(kit))
    expect(nodes.map((node) => node.properties.type.const)).toEqual(Object.keys(kit.blocks).sort())
    const swing = nodes.find((node) => node.properties.type.const === 'Swing')!
    expect(Object.keys(swing.properties.props.properties).sort()).toEqual(['caption', 'party', 'seats'])
    expect(swing.properties.props.properties.party).toEqual({ enum: ['red', 'blue'] })
    expect(Object.keys(swing.properties.bind.properties).sort()).toEqual(['caption', 'seats'])
    expect(swing.properties.bindStyle).toMatchObject({ additionalProperties: { $ref: '#/$defs/valuePath' } })
  })

  it('binds only to the kit’s sources and the paths every widget can read', () => {
    const { valuePath } = createEditSchema(kit).$defs
    const reads = (path: string) => new RegExp(valuePath.pattern).test(path)
    expect([reads('seat.name'), reads('item.title'), reads('props.author'), reads('story.title')]).toEqual([true, true, true, false])
  })

  it('takes a library’s components as blocks, and a use of one made in the same answer', () => {
    const byline = {
      version: 2,
      kind: 'component' as const,
      id: 'byline',
      name: 'Byline',
      props: { author: { type: 'string' as const } },
      root: { id: 'b', type: 'Text' },
    }
    expect(nodesOf(createEditSchema(kit, [byline])).some((node) => node.properties.type.const === 'byline')).toBe(true)
    const whole = createWidgetsSchema(kit)
    expect(whole.items.required).toEqual(['id', 'name', 'root'])
    expect(nodesOf(whole).at(-1)!.properties.type).toMatchObject({ pattern: '^[a-z0-9]+(-[a-z0-9]+)*$' })
  })
})
