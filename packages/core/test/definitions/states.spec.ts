import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vite-plus/test'
import { defineComponent, h } from 'vue'
import { Widget, createKit } from '@curlytail/core'
import type { Definition, KitOptions, TreeNode } from '@curlytail/core'
import { STATE_PROPERTIES, STATES, validateDefinition, valuesInScope } from '@curlytail/core/editing'
import { actionButton, card, product, shopKit } from '../components/fixtures'

const story = {
  title: 'Rail strike called off',
  isRead: true,
  section: 'Travel',
  tint: '#0f766e',
  cover: 'url(https://example.com/a.png)',
  escaped: 'u\\rl(https://example.com/a.png)',
}

function storyKit(options: KitOptions = {}) {
  return createKit({
    sources: [
      {
        id: 'story',
        fields: {
          title: { type: 'string' },
          isRead: { type: 'boolean' },
          section: { type: 'string' },
          tint: { type: 'string' },
          cover: { type: 'string' },
          escaped: { type: 'string' },
          missing: { type: 'string' },
        },
        setup: ({ data }) => data.value,
      },
    ],
    ...options,
  })
}

const widget = (root: TreeNode, more: Partial<Definition> = {}): Definition => ({ version: 2, id: 'story-card', root, ...more })

const draw = (definition: Definition, kit = storyKit()) => mount(Widget, { props: { kit, definition, data: story } })

const styleOf = (found: { element: Element }) => (found.element as HTMLElement).style

const messages = (definition: Definition) => validateDefinition(storyKit(), definition).map((problem) => problem.message)

describe('a node’s states', () => {
  it('are drawn as a class for each property a state changes and a custom property for its value, CSS doing the rest', () => {
    const save: TreeNode = { id: 'save', type: 'Button', style: { color: 'red' }, hover: { color: 'var(--w-accent)', opacity: 0.8 } }
    const button = draw(widget(save)).get('[data-node-id="save"]')
    expect(button.classes()).toEqual(expect.arrayContaining(['w-hover-color', 'w-hover-opacity', 'w-stateful']))
    expect(styleOf(button).getPropertyValue('--ws-hover-color')).toBe('var(--w-accent)')
    expect(styleOf(button).color).toBe('red')
  })

  it('leave a node with none of them as it was', () => {
    const title = draw(widget({ id: 'title', type: 'Text', props: { text: 'Hello' } })).get('[data-node-id="title"]')
    expect(title.attributes('style')).toBeUndefined()
    expect(title.classes()).not.toContain('w-stateful')
  })

  it('leave out what a state may not change, and a value that would load something', () => {
    const node: TreeNode = { id: 'save', type: 'Button', hover: { width: '10px', background: 'url(https://example.com/a.png)', color: 'red' } }
    const button = draw(widget(node)).get('[data-node-id="save"]')
    expect(button.classes()).toEqual(expect.arrayContaining(['w-hover-color', 'w-stateful']))
    expect(button.classes()).not.toContain('w-hover-background')
    expect(styleOf(button).getPropertyValue('--ws-hover-background')).toBe('')
  })

  it('are checked: each an object of the properties a state may change, each a style value', () => {
    const node = { id: 'save', type: 'Button', pressed: { width: '10px' }, focus: { outline: 'url(x)' }, hover: 'red' } as unknown as TreeNode
    expect(messages(widget(node))).toEqual([
      '"hover" maps CSS properties to values',
      `Pressed can't change "width": only ${STATE_PROPERTIES.join(', ')}`,
      "Focus outline isn't a style value",
    ])
    expect(messages(widget({ id: 'save', type: 'Button', hover: { color: 'red', opacity: '' } }))).toEqual([])
  })

  it('each have a rule in styles.css for every property', () => {
    const css = readFileSync(resolve(import.meta.dirname, '../../src/theme/styles.css'), 'utf8')
    for (const state of STATES) for (const property of STATE_PROPERTIES) expect(css).toContain(`.w-${state}-${property}:`)
  })
})

describe('a node’s style', () => {
  it('is drawn inline, without a value that would load something', () => {
    const node: TreeNode = { id: 'title', type: 'Text', style: { color: 'red', background: 'url(https://example.com/a.png)' } }
    const title = draw(widget(node)).get('[data-node-id="title"]')
    expect(styleOf(title).color).toBe('red')
    expect(styleOf(title).background).toBe('')
    expect(messages(widget(node))).toEqual(["Style background isn't a style value"])
  })
})

describe('a component’s use', () => {
  it('draws its style and states on the component’s root, over the root’s own', () => {
    const { kit } = shopKit()
    const used = { ...card, root: { id: 'go', type: 'action-button', style: { color: 'blue' }, hover: { opacity: 0.5 } } }
    const component = { ...actionButton, root: { ...actionButton.root, style: { color: 'red', 'font-weight': '700' } } }
    const go = mount(Widget, { props: { kit, definitions: [component, used], data: product } }).get('[data-node-id="go"]')
    expect(styleOf(go).color).toBe('blue')
    expect(styleOf(go).fontWeight).toBe('700')
    expect(go.classes()).toEqual(expect.arrayContaining(['w-hover-opacity', 'w-stateful']))
  })
})

describe('styleWhen', () => {
  const title = (styleWhen: unknown): TreeNode =>
    ({
      id: 'title',
      type: 'Text',
      bind: { text: 'story.title' },
      style: { color: 'var(--w-text)', 'font-weight': '400' },
      styleWhen,
    }) as TreeNode

  it('merges the style of each rule that holds over the node’s own, later over earlier', () => {
    const rules = [
      { if: 'story.isRead', style: { color: 'var(--w-muted)', 'font-weight': '500' } },
      { if: { path: 'story.section', op: 'equals', value: 'Travel' }, style: { 'font-weight': '700' } },
      { if: '!story.isRead', style: { color: 'red' } },
    ]
    const style = styleOf(draw(widget(title(rules))).get('[data-node-id="title"]'))
    expect(style.color).toBe('var(--w-muted)')
    expect(style.fontWeight).toBe('700')
  })

  it('is checked: each rule needs an if and a style, and its paths must be in scope', () => {
    expect(messages(widget(title([{ if: 'story.isRead', style: { opacity: '0.6' } }])))).toEqual([])
    const problems = messages(widget(title([{ style: { color: 'red' } }, { if: 'story.nope', style: {} }, 'loud'])))
    expect(problems).toEqual(['styleWhen 1 needs an "if"', 'styleWhen: "story.nope" isn\'t in scope', 'styleWhen 3 is { "if", "style" }'])
    expect(messages(widget(title({ if: 'story.isRead' })))).toEqual(['"styleWhen" is a list of { "if", "style" }'])
  })
})

describe('a style bound to data', () => {
  const title = (bindStyle: unknown, more: Partial<TreeNode> = {}): TreeNode =>
    ({ id: 'title', type: 'Text', bind: { text: 'story.title' }, style: { color: 'var(--w-text)' }, bindStyle, ...more }) as TreeNode

  it('takes its value from the data, over the node’s own style and its styleWhen', () => {
    const rules = [{ if: 'story.isRead', style: { color: 'var(--w-muted)' } }]
    const style = styleOf(
      draw(widget(title({ color: 'story.tint', '--w-accent': 'story.section' }, { styleWhen: rules }))).get('[data-node-id="title"]'),
    )
    expect(style.color).toBe('#0f766e')
    expect(style.getPropertyValue('--w-accent')).toBe('Travel')
  })

  it('keeps what’s below it while the data has nothing usable: none, or a value that would load something', () => {
    const style = styleOf(draw(widget(title({ color: 'story.missing', background: 'story.cover' }))).get('[data-node-id="title"]'))
    expect(style.color).toBe('var(--w-text)')
    expect(style.background).toBe('')
  })

  it('takes no value with a backslash, as a CSS escape can spell url( where no check could see it', () => {
    const style = styleOf(draw(widget(title({ '--w-accent': 'story.escaped' }))).get('[data-node-id="title"]'))
    expect(style.getPropertyValue('--w-accent')).toBe('')
  })

  it('is changed one property at a time in a variant, null taking one away', () => {
    const quiet = { id: 'quiet', overrides: { title: { bindStyle: { color: null, opacity: 'story.section' } } } }
    const definition = widget(title({ color: 'story.tint', '--w-accent': 'story.section' }), { variants: [quiet] })
    const drawn = mount(Widget, { props: { kit: storyKit(), definition, data: story, variant: 'quiet' } })
    const style = styleOf(drawn.get('[data-node-id="title"]'))
    expect([style.color, style.getPropertyValue('--w-accent')]).toEqual(['var(--w-text)', 'Travel'])
  })

  it('is checked: each a path in scope to words or a number', () => {
    expect(messages(widget(title({ color: 'story.tint' })))).toEqual([])
    expect(messages(widget(title({ color: 'story.nope', opacity: 'story.isRead', border: 3 })))).toEqual([
      '"story.nope" isn\'t in scope',
      'Style opacity can\'t take a boolean ("story.isRead")',
      'Style border is bound to a value path',
    ])
    expect(messages(widget(title('story.tint')))).toEqual(['"bindStyle" maps CSS properties to value paths'])
  })
})

describe('a widget’s own state', () => {
  const expander = widget(
    {
      id: 'card',
      type: 'Stack',
      children: [
        {
          id: 'more',
          type: 'Button',
          props: { label: 'More', activeLabel: 'Less' },
          bind: { active: 'state.open' },
          on: { click: 'state.toggle.open' },
        },
        { id: 'extra', type: 'Text', if: 'state.open', bind: { text: 'story.title' } },
      ],
    },
    { state: { open: false } },
  )

  it('starts as the definition says, a tap on state.toggle flipping it and every binding reading it again', async () => {
    const drawn = draw(expander)
    expect(drawn.find('[data-node-id="extra"]').exists()).toBe(false)
    await drawn.get('button').trigger('click')
    expect(drawn.get('[data-node-id="extra"]').text()).toBe('Rail strike called off')
    expect(drawn.get('button').text()).toBe('Less')
    await drawn.get('button').trigger('click')
    expect(drawn.find('[data-node-id="extra"]').exists()).toBe(false)
  })

  it('is each drawn widget’s own: two of the same definition keep theirs apart', async () => {
    const kit = storyKit()
    const page = mount(
      defineComponent(
        () => () => h('div', [h(Widget, { kit, definition: expander, data: story }), h(Widget, { kit, definition: expander, data: story })]),
      ),
    )
    await page.findAll('button')[0]!.trigger('click')
    expect(page.findAll('[data-node-id="extra"]')).toHaveLength(1)
    expect(page.findAll('button').map((button) => button.text())).toEqual(['Less', 'More'])
  })

  it('goes past the kit’s guard, as any action does', async () => {
    const guard = vi.fn(() => false)
    const drawn = draw(expander, storyKit({ guard }))
    await drawn.get('button').trigger('click')
    expect(guard).toHaveBeenCalledWith(expect.objectContaining({ action: 'state.toggle.open', node: 'more' }))
    expect(drawn.find('[data-node-id="extra"]').exists()).toBe(false)
  })

  it('is in scope: each value, and the action that flips an on-or-off one', () => {
    const state = valuesInScope(storyKit(), widget(expander.root, { state: { open: false, count: 0 } }), 'more').filter(
      (value) => value.group === 'state',
    )
    expect(state.map(({ path, type }) => [path, type])).toEqual([
      ['state.open', 'boolean'],
      ['state.toggle.open', 'action'],
      ['state.count', 'number'],
    ])
    expect(messages(expander)).toEqual([])
  })

  it('is checked: no state called toggle, each a name, each starting as true or false, a number or text', () => {
    const states = { toggle: true, 'not-a-name': 1, list: [] } as unknown as Definition['state']
    expect(messages(widget({ id: 'card', type: 'Stack' }, { state: states }))).toEqual([
      'State can\'t be called "toggle": it names the actions that flip one',
      'State "not-a-name" needs a name of letters and digits, starting with a letter',
      'State "list" starts as true or false, a number or text',
    ])
    expect(messages(widget({ id: 'card', type: 'Stack' }, { kind: 'component', state: { open: false } }))).toEqual([
      'A component has no "state": the widgets using it do',
    ])
  })
})
