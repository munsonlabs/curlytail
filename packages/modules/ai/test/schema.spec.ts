import { describe, expect, it } from 'vite-plus/test'
import { applyEdits, createEditSchema, createWidgetsSchema } from '@curlytail/ai/requests'
import { kit, text, widget } from './fixtures'

type Node = {
  properties: {
    type: { const: string }
    props: { properties: Record<string, unknown> }
    bind: { properties: Record<string, unknown> }
    bindStyle: unknown
  }
}

const nodesOf = (schema: { $defs: { node: { anyOf: unknown[] } } }) => schema.$defs.node.anyOf as Node[]

type SetEdit = { properties: { op: { const: string }; node?: unknown; variant?: unknown; path?: { pattern: string } } }

// The path a `set` may name, on a node or (with neither a node nor a variant) on the widget itself.
function setPaths(onNode: boolean) {
  const sets = (createEditSchema(kit).items.anyOf as unknown as SetEdit[]).filter((edit) => edit.properties.op.const === 'set')
  const set = sets.find((edit) => (onNode ? !!edit.properties.node : !edit.properties.node && !edit.properties.variant))!
  return new RegExp(set.properties.path!.pattern)
}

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

  it('lets a model set every field of a widget and of a node that its edits are applied to', () => {
    const card = widget('card', 'story', [text('title', 'story.title')])
    const widgetFields = ['name', 'match', 'vars', 'state', 'fixedColors', 'props']
    const nodeFields = ['props', 'bind', 'on', 'if', 'style', 'bindStyle', 'styleWhen', 'hover', 'pressed', 'focus', 'slot']
    for (const field of widgetFields) {
      expect(applyEdits(card, [{ op: 'set', path: `${field}.x`, value: 1 }]).problems).toEqual([])
      expect(setPaths(false).test(`${field}.x`)).toBe(true)
    }
    for (const field of nodeFields) {
      expect(applyEdits(card, [{ op: 'set', node: 'title', path: `${field}.x`, value: 1 }]).problems).toEqual([])
      expect(setPaths(true).test(`${field}.x`)).toBe(true)
    }
  })
})
