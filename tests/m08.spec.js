import { describe, expect, it } from 'vitest'
import { computed } from 'vue'
import { mount } from '@vue/test-utils'
import { createKit, Widget } from '@curlytail/core'
import { hasErrors, validateDefinition, valuesInScope } from '@curlytail/core/editing'

const kit = createKit({
  sources: [
    {
      id: 'story',
      fields: {
        title: { type: 'string' },
        isSaved: { type: 'boolean' },
        items: { type: 'list', item: { type: 'object', fields: { title: { type: 'string' } } } },
      },
      setup: ({ data }) => ({ title: computed(() => data.value.title), isSaved: false, items: [] }),
    },
    { id: 'actions', fields: { open: { type: 'action' } }, setup: () => ({ open: () => {} }) },
  ],
  blocks: [{ type: 'Note', container: false, props: {}, component: { render: () => null } }],
})

/** A version 2 widget around `root`, with whatever else `rest` gives it. */
const widget = (root, rest = {}) => ({ version: 2, id: 'card', root, ...rest })
const text = (id, more = {}) => ({ id, type: 'Text', ...more })
const messages = (definition) => validateDefinition(kit, definition).map((issue) => issue.message)

const card = widget(
  {
    id: 'card',
    type: 'Card',
    on: { click: 'actions.open' },
    children: [
      text('title', { props: { variant: 'title' }, bind: { text: 'story.title' } }),
      { id: 'list', type: 'Repeat', bind: { items: 'story.items' }, children: [text('item', { bind: { text: 'item.title' } })] },
      { id: 'save', type: 'Button', slot: 'footer', if: '!story.isSaved', props: { label: 'Save' } },
    ],
  },
  { match: [{ path: 'type', op: 'equals', value: 'article' }] },
)

describe('milestone 8: a widget that draws as written', () => {
  it('has no issues', () => {
    expect(validateDefinition(kit, card)).toEqual([])
    expect(hasErrors([])).toBe(false)
  })

  it('is drawn by <Widget> even when it has errors: checking is the editor’s job, and the loader’s', () => {
    const broken = widget({ id: 'card', type: 'Stack', children: [text('t', { props: { text: 'Still drawn' } }), { id: 't', type: 'Hologram' }] })
    expect(hasErrors(validateDefinition(kit, broken))).toBe(true)
    expect(mount(Widget, { props: { kit, definition: broken, data: {} } }).text()).toBe('Still drawn')
  })
})

describe('milestone 8: what validation finds', () => {
  it('a version it does not read', () => {
    expect(messages({ ...card, version: 1 })).toEqual(['Unsupported widget version 1, expected 2'])
    expect(messages({ ...card, version: undefined })).toHaveLength(1)
  })

  it('an id used twice, and a block the kit has not got, at the node', () => {
    const issues = validateDefinition(kit, widget({ id: 'card', type: 'Stack', children: [text('card'), { id: 'x', type: 'Hologram' }] }))
    expect(issues).toEqual([
      { nodeId: 'card', message: 'Duplicate node id "card"' },
      { nodeId: 'x', message: 'Unknown block "Hologram"' },
    ])
  })

  it('a prop of the wrong type, as an error, and a prop the block has not got, as a warning', () => {
    const issues = validateDefinition(kit, widget(text('t', { props: { variant: 'huge', text: 3, colour: 'red' } })))
    expect(issues.map((issue) => [issue.message, issue.severity])).toEqual([
      [expect.stringMatching(/^Text\.variant is one of title, (subtitle, )?body, caption$/), undefined],
      ['Text.text is a string', undefined],
      ['Text has no prop "colour"', 'warning'],
    ])
    expect(hasErrors(validateDefinition(kit, widget(text('t', { props: { colour: 'red' } }))))).toBe(false)
  })

  it('a binding to a path out of scope, or of a type the prop does not take, or a prop that is not bound', () => {
    expect(messages(widget(text('t', { bind: { text: 'story.headline' } })))).toEqual(['"story.headline" isn\'t in scope'])
    expect(messages(widget(text('t', { bind: { text: 'story.isSaved' } })))).toEqual(['Text.text can\'t take a boolean ("story.isSaved")'])
    expect(messages(widget(text('t', { bind: { variant: 'story.title' } })))).toEqual(["Text.variant can't be bound"])
  })

  it('item and repeat only inside a Repeat', () => {
    expect(messages(widget(text('t', { bind: { text: 'item.title' } })))).toEqual(['"item.title" isn\'t in scope'])
    expect(messages(widget(text('t', { bind: { text: 'repeat.number' } })))).toEqual(['"repeat.number" isn\'t in scope'])
  })

  it('a click on a block that cannot be tapped, or naming something that is not an action', () => {
    expect(messages(widget({ id: 'n', type: 'Note', on: { click: 'actions.open' } }))).toEqual(["Note can't be tapped"])
    expect(messages(widget({ id: 'b', type: 'Button', on: { click: 'story.title' } }))).toEqual(['"story.title" isn\'t an action in scope'])
  })

  it("an if out of scope, of the wrong shape, or with a test it doesn't know", () => {
    expect(messages(widget(text('t', { if: 'story.image' })))).toEqual(['"story.image" isn\'t in scope'])
    expect(messages(widget(text('t', { if: ['story.title'] })))).toEqual(['Several tests are { "any": [...] } or { "all": [...] }, not a list alone'])
    expect(messages(widget(text('t', { if: { path: 'story.title', op: 'like', value: 'x' } })))).toEqual(['"story.title" has an unknown test "like"'])
    expect(messages(widget(text('t'), { match: [{ path: 'type', op: 'like' }] }))).toEqual(['Condition 1 has an unknown test "like"'])
  })

  it("children on a block that takes none, and a slot the block hasn't got", () => {
    expect(messages(widget(text('t', { children: [text('u')] })))).toEqual(["Text can't have children"])
    expect(validateDefinition(kit, widget({ id: 'c', type: 'Card', children: [text('t', { slot: 'aside' })] }))).toEqual([
      { nodeId: 't', message: 'Card has no slot "aside" (it has header, media, footer)' },
    ])
  })

  it("a variant overriding a node that isn't there, or binding one out of scope, naming the variant", () => {
    const variants = [{ id: 'quiet', overrides: { ghost: { hidden: true }, title: { bind: { text: 'story.subtitle' } } } }]
    expect(validateDefinition(kit, { ...card, variants })).toEqual([
      { variant: 'quiet', nodeId: 'ghost', message: "Overrides a node that doesn't exist" },
      { variant: 'quiet', nodeId: 'title', message: '"story.subtitle" isn\'t in scope' },
    ])
  })
})

describe('milestone 8: what a node can read', () => {
  it("lists the kit's sources' fields, and inside a Repeat its item's and where it sits, first", () => {
    expect(valuesInScope(kit, card, 'title').map((value) => value.path)).toEqual(['story.title', 'story.isSaved', 'story.items', 'actions.open'])
    const inside = valuesInScope(kit, card, 'item').map((value) => value.path)
    expect(inside.slice(0, 2)).toEqual(['item', 'item.title'])
    expect(inside).toContain('repeat.number')
    expect(valuesInScope(kit, card, 'item').find((value) => value.path === 'actions.open').type).toBe('action')
  })
})
