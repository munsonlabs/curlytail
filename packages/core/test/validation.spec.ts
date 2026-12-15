import { describe, expect, it } from 'vite-plus/test'
import { defineComponent, h } from 'vue'
import { createKit } from '@curlytail/core'
import type { Definition, TreeNode, Variant } from '@curlytail/core'
import { hasErrors, validateDefinition } from '@curlytail/core/editing'
import { productCard } from './fixtures'

const Shelf = defineComponent({
  setup:
    (_, { slots }) =>
    () =>
      h('div', slots.default?.()),
})
const kit = createKit({
  blocks: [{ type: 'Shelf', container: true, slots: { default: { accepts: ['Text'], max: 2 } }, props: {}, component: Shelf }],
})

const widget = (root: TreeNode, rest: Partial<Definition> = {}): Definition => ({ version: 2, id: 'card', root, ...rest })
const text = (id: string, more: Partial<TreeNode> = {}): TreeNode => ({ id, type: 'Text', ...more })
const stack = (...children: TreeNode[]): TreeNode => ({ id: 'stack', type: 'Stack', children })
const messages = (definition: unknown) => validateDefinition(kit, definition).map((problem) => problem.message)

describe('a definition that draws as written', () => {
  it('has no problems, so no errors', () => {
    expect(validateDefinition(kit, productCard)).toEqual([])
    expect(hasErrors([])).toBe(false)
  })
})

describe('a definition’s problems', () => {
  it('say a version this Curlytail doesn’t read', () => {
    expect(messages({ ...productCard, version: 1 })).toEqual(['Unsupported widget version 1, expected 2'])
    expect(messages({ ...productCard, version: undefined })).toEqual(['Unsupported widget version undefined, expected 2'])
  })

  it('say what isn’t a widget at all, and never throw', () => {
    expect(messages(null)).toEqual(['A widget is an object: { "version", "id", "root" }'])
    expect(messages({ version: 2, id: 'card' })).toEqual(['A widget needs a root: the node its tree starts from'])
    for (const id of ['Card', 'card#top', 'card?x', 'cards/card', '-card'])
      expect(messages({ ...productCard, id })).toEqual(["A widget's id is lowercase letters, digits and dashes, as its file is named for it"])
    expect(messages(widget(stack(text('t'), 'odd' as unknown as TreeNode)))).toEqual(['Each node is an object with an id and a type'])
    expect(validateDefinition(kit, widget({ id: 'loose', type: 'Stack', children: 'none' } as unknown as TreeNode))).toEqual([
      { nodeId: 'loose', message: '"children" is a list of nodes' },
    ])
    expect(messages(widget(text('t'), { variants: [{ overrides: [] }] as unknown as Variant[] }))).toEqual(['Each variant is an object with an id'])
  })

  it('say an id used twice, and a block the kit hasn’t got, each at its node', () => {
    expect(validateDefinition(kit, widget(stack(text('stack'), { id: 'x', type: 'Hologram' })))).toEqual([
      { nodeId: 'stack', message: 'Duplicate node id "stack"' },
      { nodeId: 'x', message: 'Unknown block "Hologram"' },
    ])
  })

  it('say a prop of the wrong type as an error, and one the block hasn’t got as a warning that never blocks', () => {
    const problems = validateDefinition(kit, widget(text('t', { props: { variant: 'huge', lines: '2', colour: 'red' } })))
    expect(problems).toEqual([
      { nodeId: 't', message: 'Text.variant is one of title, subtitle, body, caption' },
      { nodeId: 't', message: 'Text.lines is a number' },
      { nodeId: 't', message: 'Text has no prop "colour"', severity: 'warning' },
    ])
    expect(hasErrors(validateDefinition(kit, widget(text('t', { props: { colour: 'red' } }))))).toBe(false)
  })

  it('say a binding to a prop the block hasn’t got', () => {
    expect(messages(widget({ id: 'gap', type: 'Divider', bind: { colour: 'story.colour' } }))).toContain('Divider has no prop "colour"')
  })

  it('say a tap on a block that can’t be tapped, and an event widgets don’t handle', () => {
    expect(messages(widget({ id: 'gap', type: 'Divider', on: { click: 'actions.open' } }))[0]).toBe("Divider can't be tapped")
    expect(messages(widget(text('t', { on: { hover: 'actions.open' } } as unknown as TreeNode)))[0]).toBe('Widgets only handle "click", not "hover"')
  })

  it('say what’s wrong with an if’s shape, a condition’s test, or a match’s', () => {
    expect(messages(widget(text('t', { if: ['story.title'] as unknown as string })))).toEqual([
      'Several tests are { "any": [...] } or { "all": [...] }, not a list alone',
    ])
    expect(messages(widget(text('t', { if: { path: 'story.title', op: 'like' as 'equals', value: 'x' } })))[0]).toBe(
      '"story.title" has an unknown test "like"',
    )
    expect(messages(widget(text('t', { if: { all: ['!'] } })))[0]).toBe('Condition needs a path')
    expect(messages(widget(text('t'), { match: [{ path: 'type', op: 'like' as 'equals' }] }))).toEqual([
      'Condition 1: "type" has an unknown test "like"',
    ])
  })

  it('say children on a block that takes none', () => {
    expect(messages(widget(text('t', { children: [text('u')] })))).toEqual(["Text can't have children"])
  })

  it('say a slot the parent hasn’t got, a block a slot doesn’t take, and a slot with no room, each at the child', () => {
    expect(validateDefinition(kit, widget({ id: 'c', type: 'Card', children: [text('t', { slot: 'aside' })] }))).toEqual([
      { nodeId: 't', message: 'Card has no slot "aside" (it has header, media, footer)' },
    ])
    expect(messages(widget(stack(text('t', { slot: 'aside' }))))).toEqual(['Stack has no slot "aside"'])
    const shelf: TreeNode = { id: 'shelf', type: 'Shelf', children: [text('a'), { id: 'b', type: 'Button' }, text('c')] }
    expect(validateDefinition(kit, widget(shelf))).toEqual([
      { nodeId: 'b', message: "Shelf's default slot doesn't take Button" },
      { nodeId: 'c', message: "Shelf's default slot has no room for another" },
    ])
  })
})

describe('a variant’s problems', () => {
  const titled = (...variants: Variant[]) => widget(stack(text('title'), text('by')), { variants })

  it('name the variant, and the node when there is one', () => {
    const quiet: Variant = {
      id: 'quiet',
      overrides: { ghost: { hidden: true }, stack: { order: ['by', 'photo'] }, title: { props: { lines: 'two' } } },
    }
    expect(validateDefinition(kit, titled(quiet))).toEqual([
      { variant: 'quiet', nodeId: 'ghost', message: "Overrides a node that doesn't exist" },
      { variant: 'quiet', nodeId: 'stack', message: 'Orders "photo", which isn\'t a child' },
      { variant: 'quiet', nodeId: 'title', message: 'Text.lines is a number' },
    ])
  })

  it('say a size it doesn’t know, a rule’s test, and an id that’s taken', () => {
    const tiny: Variant = { id: 'tiny', when: { size: ['tiny' as 'narrow'] } }
    const ruled: Variant = { id: 'ruled', when: { if: { path: 'story.title', op: 'like' as 'equals' } } }
    expect(messages(titled(tiny, ruled, { id: 'tiny' }, { id: 'base' }))).toEqual([
      'Unknown size "tiny"',
      'Rule "story.title" has an unknown test "like"',
      'Two variants share the id "tiny"',
      '"base" is the widget without a variant, so no variant can take it',
    ])
  })

  it('leave out what the base already says', () => {
    const problems = validateDefinition(kit, widget(stack({ id: 'x', type: 'Hologram' }), { variants: [{ id: 'quiet' }] }))
    expect(problems).toEqual([{ nodeId: 'x', message: 'Unknown block "Hologram"' }])
  })
})
