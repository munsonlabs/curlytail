import { describe, expect, it } from 'vite-plus/test'
import { defineComponent, h } from 'vue'
import { createKit, darkTheme, lightTheme } from '@curlytail/core'
import type { Definition, SourceSpec, TreeNode, Variant } from '@curlytail/core'
import { hasErrors, validateDefinition, valuesInScope } from '@curlytail/core/editing'
import { productCard } from '../fixtures'

const Shelf = defineComponent({
  setup:
    (_, { slots }) =>
    () =>
      h('div', slots.default?.()),
})
const story = {
  id: 'story',
  fields: {
    title: { type: 'string' },
    count: { type: 'number' },
    isSaved: { type: 'boolean' },
    tags: { type: 'list' },
    extra: { type: 'object', open: true },
    stories: { type: 'list', item: { type: 'object', fields: { title: { type: 'string' }, image: { type: 'string' } } } },
  },
  setup: () => ({}),
} satisfies SourceSpec
const actions = { id: 'actions', fields: { open: { type: 'action' } }, setup: () => ({ open: () => {} }) } satisfies SourceSpec
const kit = createKit({
  sources: [story, actions],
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
    expect(messages(widget(text('t', { on: { hover: 'actions.open' } } as unknown as TreeNode)))[0]).toBe('Text has no "hover" event')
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

  it('say a group that isn’t a name, a scheme that isn’t light or dark, and an id with a space', () => {
    const grouped: Variant = { id: 'big', group: 'size group' }
    const dim: Variant = { id: 'dim', when: { scheme: 'sepia' as 'dark' } }
    expect(messages(titled(grouped, dim, { id: 'two words' }))).toEqual([
      'A variant’s group is a name, with no spaces',
      'Unknown scheme "sepia": a rule tests "light" or "dark"',
      '"two words" has a space: a widget names the variants it draws separated by them',
    ])
  })

  it('say a style override on a node that doesn’t exist, and a style it can’t set', () => {
    const styled: Variant = { id: 'loud', overrides: { ghost: { style: { color: 'red' } }, title: { hover: { 'font-size': '20px' } } } }
    expect(validateDefinition(kit, titled(styled))).toEqual([
      { variant: 'loud', nodeId: 'ghost', message: "Overrides a node that doesn't exist" },
      ...validateDefinition(kit, widget(stack({ ...text('title'), hover: { 'font-size': '20px' } }, text('by')))).map((problem) => ({
        ...problem,
        variant: 'loud',
      })),
    ])
  })

  it('leave out what the base already says', () => {
    const problems = validateDefinition(kit, widget(stack({ id: 'x', type: 'Hologram' }), { variants: [{ id: 'quiet' }] }))
    expect(problems).toEqual([{ nodeId: 'x', message: 'Unknown block "Hologram"' }])
  })
})

describe('what a node can read', () => {
  const listed = widget(stack(text('title'), { id: 'list', type: 'Repeat', bind: { items: 'story.stories' }, children: [text('item')] }))
  const paths = (nodeId: string, definition: Definition = listed) => valuesInScope(kit, definition, nodeId).map((value) => value.path)

  it('is the kit’s sources’ fields, outside a Repeat', () => {
    expect(paths('title')).toEqual([
      'story.title',
      'story.count',
      'story.isSaved',
      'story.tags',
      'story.extra',
      'story.stories',
      'actions.open',
      'screen.size',
      'screen.width',
      'screen.landscape',
    ])
    expect(paths('list')).not.toContain('item')
  })

  it('is, inside a Repeat, its item’s fields first, typed by its list’s, and where the item sits last', () => {
    const inside = valuesInScope(kit, listed, 'item')
    expect(inside.slice(0, 3).map((value) => [value.path, value.type])).toEqual([
      ['item', 'object'],
      ['item.title', 'string'],
      ['item.image', 'string'],
    ])
    expect(inside.slice(-5).map((value) => value.path)).toEqual(['repeat.index', 'repeat.number', 'repeat.first', 'repeat.last', 'repeat.count'])
  })

  it('is anything under item when the list says nothing of its items', () => {
    const tagged = widget({ id: 'list', type: 'Repeat', bind: { items: 'story.tags' }, children: [text('tag', { bind: { text: 'item.name' } })] })
    expect(valuesInScope(kit, tagged, 'tag')[0]).toMatchObject({ path: 'item', open: true })
    expect(validateDefinition(kit, tagged)).toEqual([])
  })
})

describe('a binding’s problems', () => {
  it('say a path no source provides, at the node', () => {
    expect(validateDefinition(kit, widget(text('t', { bind: { text: 'story.headline' } })))).toEqual([
      { nodeId: 't', message: '"story.headline" isn\'t in scope' },
    ])
  })

  it('say a value of a type the prop doesn’t take, and a prop that takes no binding', () => {
    expect(messages(widget({ id: 'photo', type: 'Image', props: { alt: '' }, bind: { src: 'story.count' } }))).toEqual([
      'Image.src can\'t take a number ("story.count")',
    ])
    expect(messages(widget(text('t', { bind: { text: 'actions.open' } })))).toEqual(['Text.text can\'t take an action ("actions.open")'])
    expect(messages(widget(text('t', { bind: { variant: 'story.title' } })))).toEqual(["Text.variant can't be bound"])
  })

  it('read a negated path as a boolean', () => {
    expect(messages(widget({ id: 'b', type: 'Button', bind: { active: '!story.title' } }))).toEqual([])
  })

  it('type item by its list’s items, and say item and repeat outside a Repeat', () => {
    const inside = (child: TreeNode) => widget({ id: 'list', type: 'Repeat', bind: { items: 'story.stories' }, children: [child] })
    expect(messages(inside(text('t', { bind: { text: 'item.title' } })))).toEqual([])
    expect(messages(inside(text('t', { bind: { text: 'item.byline' } })))).toEqual(['"item.byline" isn\'t in scope'])
    expect(messages(inside(text('t', { bind: { text: 'repeat.number' } })))).toEqual([])
    expect(messages(widget(text('t', { bind: { text: 'item.title' } })))).toEqual(['"item.title" isn\'t in scope'])
    expect(messages(widget(text('t', { bind: { text: 'repeat.number' } })))).toEqual(['"repeat.number" isn\'t in scope'])
  })

  it('take every path under an open field, of any type', () => {
    expect(messages(widget(text('t', { bind: { text: 'story.extra.anything.at.all' } })))).toEqual([])
    expect(messages(widget({ id: 'photo', type: 'Image', props: { alt: '' }, bind: { src: 'story.extra.image' } }))).toEqual([])
  })
})

describe('what a tap, an if and a rule read', () => {
  it('say a tap naming something that isn’t an action, or an argument out of scope', () => {
    expect(messages(widget({ id: 'b', type: 'Button', on: { click: 'story.title' } }))).toEqual(['"story.title" isn\'t an action in scope'])
    expect(messages(widget({ id: 'b', type: 'Button', on: { click: { action: 'actions.open', arg: 'story.link' } } }))).toEqual([
      '"story.link" isn\'t in scope',
    ])
  })

  it('say an if out of scope, one testing an action, and an includes on what can’t include', () => {
    expect(messages(widget(text('t', { if: '!story.image' })))).toEqual(['"!story.image" isn\'t in scope'])
    expect(messages(widget(text('t', { if: 'actions.open' })))).toEqual(['Can\'t use action "actions.open" as a condition'])
    expect(messages(widget(text('t', { if: { path: 'story.count', op: 'includes', value: 1 } })))).toEqual([
      'Can\'t test whether a number includes something ("story.count")',
    ])
  })

  it('say a variant’s rule out of scope, and a variant binding out of scope, naming the variant', () => {
    const quiet: Variant = { id: 'quiet', when: { if: 'story.isQuiet' }, overrides: { t: { bind: { text: 'story.subtitle' } } } }
    expect(validateDefinition(kit, widget(text('t'), { variants: [quiet] }))).toEqual([
      { variant: 'quiet', message: 'Rule "story.isQuiet" isn\'t in scope' },
      { variant: 'quiet', nodeId: 't', message: '"story.subtitle" isn\'t in scope' },
    ])
  })
})

describe('a widget’s own colours', () => {
  const plain: Definition = { version: 2, id: 'tile', root: { id: 'root', type: 'Text' } }
  const darkKit = createKit({ themes: [lightTheme, darkTheme] })
  const warnings = (definition: Definition) => validateDefinition(darkKit, definition).map((problem) => problem.message)

  it('warn that one it sets won’t follow a dark theme, unless it has a dark value or the widget says its colours are fixed', () => {
    expect(warnings({ ...plain, vars: { surface: '#111' } })).toEqual([
      "Sets surface itself, so it won't change in dark mode. Leave it to the theme, give it a dark value with light-dark(), or mark the widget's colours as fixed.",
    ])
    expect(warnings({ ...plain, vars: { '--w-text': '#eee' } })).toHaveLength(1)
    expect(warnings({ ...plain, vars: { surface: 'light-dark(#fff, #111)' } })).toEqual([])
    expect(warnings({ ...plain, vars: { surface: '#111' }, fixedColors: true })).toEqual([])
    expect(validateDefinition(createKit({}), { ...plain, vars: { surface: '#111' } })).toEqual([])
  })

  it('say whether they’re fixed with true or false', () => {
    expect(validateDefinition(darkKit, { ...plain, fixedColors: 'yes' } as unknown as Definition)[0]!.message).toBe(
      '"fixedColors" is true or false: whether its colours look the same light or dark',
    )
  })
})
