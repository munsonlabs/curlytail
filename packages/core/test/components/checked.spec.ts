import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { Widget } from '@curlytail/core'
import type { Definition, Problem, TreeNode } from '@curlytail/core'
import { validateDefinition, withComponents } from '@curlytail/core/editing'
import { card, header, mediaCard, shopKit, usingMediaCard } from './fixtures'

const { kit } = shopKit()

const rated: Definition = {
  version: 2,
  kind: 'component',
  id: 'rated',
  props: { stars: { type: 'number', required: true }, tags: { type: 'list' } },
  root: { id: 'stars', type: 'Text', bind: { text: 'props.stars' } },
}

const using = (root: TreeNode): Definition => ({ ...card, root })
const problems = (definition: Definition, library: Definition[] = [rated, header, mediaCard]): Problem[] =>
  validateDefinition(withComponents(kit, library), definition)
const messages = (definition: Definition, library?: Definition[]) => problems(definition, library).map((problem) => problem.message)

describe('a use of a component', () => {
  it('is checked against its props’ types, at the use', () => {
    expect(problems(using({ id: 'use', type: 'rated', props: { stars: 'five' } }))).toEqual([{ nodeId: 'use', message: 'rated.stars is a number' }])
    expect(messages(using({ id: 'use', type: 'rated', props: { stars: 5, tags: 'news' } }))).toEqual(['rated.tags is a list'])
    expect(messages(using({ id: 'use', type: 'rated', bind: { stars: 'product.title' } }))).toEqual([
      'rated.stars can\'t take a string ("product.title")',
    ])
  })

  it('must give each prop the component needs', () => {
    expect(problems(using({ id: 'use', type: 'rated' }))).toEqual([{ nodeId: 'use', message: 'rated needs "stars"' }])
    expect(messages(using({ id: 'use', type: 'rated', props: { stars: 4 } }))).toEqual([])
  })
})

describe('a component’s own props', () => {
  it('are declared well: a name, a type, an enum’s options and a default of its type; and it has no match', () => {
    const bad: Definition = {
      ...header,
      match: [],
      props: {
        'bad-name': { type: 'string' },
        size: { type: 'huge' as never },
        tone: { type: 'enum' },
        count: { type: 'number', default: 'two' },
        story: { type: 'object', default: ['a list'] },
        go: { type: 'action', default: 'open' },
      },
      root: { id: 'root', type: 'Stack' },
    }
    expect(messages(bad, [bad])).toEqual([
      'A component has no "match": the widgets using it do',
      'Prop "bad-name" needs a name of letters and digits, starting with a letter',
      'Prop "size" has an unknown type "huge": use string, number, boolean, enum, object, list, action',
      'Prop "tone" is an enum, so it needs its options',
      'Prop "count" has a default that isn\'t a number',
      'Prop "story" has a default that isn\'t an object',
      'Prop "go" is an action: it can\'t have a default',
    ])
  })

  it('have an example of their type, drawn only in an editor, which an action can’t have', () => {
    const examples: Definition = {
      ...header,
      props: {
        title: { type: 'string', example: 'Rail strike called off' },
        count: { type: 'number', example: 'two' },
        tone: { type: 'enum', options: ['calm', 'loud'], example: 'shouty' },
        go: { type: 'action', example: 'open' },
      },
      root: { id: 'root', type: 'Stack' },
    }
    expect(messages(examples, [examples])).toEqual([
      'Prop "count" has an example that isn\'t a number',
      'Prop "tone" has an example that isn\'t one of its options',
      'Prop "go" is an action: it can\'t have an example',
    ])
  })
})

describe('a component’s variants', () => {
  const order = (wrapper: ReturnType<typeof mount>) =>
    wrapper.findAll('[data-node-id="use"] > [data-nested-node-id]').map((node) => node.attributes('data-nested-node-id'))

  it('are picked by the use’s props, the root saying which drew', () => {
    const plain = mount(Widget, { props: { kit, definitions: [mediaCard, usingMediaCard()], data: {} } })
    expect(order(plain)).toEqual(['body', 'media'])
    expect(plain.get('[data-node-id="use"]').attributes('data-component-variant')).toBe('base')
    const asked = mount(Widget, { props: { kit, definitions: [mediaCard, usingMediaCard({ mediaFirst: true })], data: {} } })
    expect(order(asked)).toEqual(['media', 'body'])
    expect(asked.get('[data-node-id="use"]').attributes('data-component-variant')).toBe('media-first')
  })

  it('leave the root unmarked for a component that has none', () => {
    const wrapper = mount(Widget, {
      props: { kit, definitions: [header, { ...card, match: [], root: { id: 'head', type: 'section-header' } }], data: {} },
    })
    expect(wrapper.get('[data-node-id="head"]').attributes('data-component-variant')).toBeUndefined()
  })

  it('are checked as a widget’s are, reading the component’s props', () => {
    expect(messages(mediaCard)).toEqual([])
    const bad = { ...mediaCard, variants: [{ id: 'x', when: { if: 'props.nothing' }, overrides: { nowhere: { hidden: true } } }] }
    expect(messages(bad, [bad])).toEqual(['Rule "props.nothing" isn\'t in scope', "Overrides a node that doesn't exist"])
  })
})
