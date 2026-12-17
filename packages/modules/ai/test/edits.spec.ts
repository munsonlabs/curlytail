import { describe, expect, it } from 'vite-plus/test'
import { applyEdits } from '@curlytail/ai/requests'
import { text, widget } from './fixtures'

const card = () => ({
  ...widget('card', 'story', [text('title', 'story.title'), text('summary', 'story.summary')]),
  variants: [{ id: 'compact', overrides: { summary: { hidden: true } } }],
})

describe('edits to a widget', () => {
  it('apply in order to a copy: a prop set, a node added, moved and removed, a variant added', () => {
    const before = card()
    const { definition, problems } = applyEdits(before, [
      { op: 'set', node: 'title', path: 'props.lines', value: 2 },
      { op: 'add', parent: 'card-root', index: 0, node: { id: 'kicker', type: 'Text', props: { text: 'Live' } } },
      { op: 'move', node: 'title', parent: 'card-root', index: 0 },
      { op: 'remove', node: 'summary' },
      { op: 'add-variant', variant: { id: 'wide', overrides: {} } },
      { op: 'set', path: 'vars.--w-accent', value: '#b91c1c' },
    ])
    expect(problems).toEqual([])
    expect(definition.root.children!.map((node) => node.id)).toEqual(['title', 'kicker'])
    expect(definition.root.children![0]!.props).toEqual({ lines: 2 })
    // A node removed takes its overrides with it, so no variant names what's gone.
    expect(definition.variants).toEqual([
      { id: 'compact', overrides: {} },
      { id: 'wide', overrides: {} },
    ])
    expect(definition.vars).toEqual({ '--w-accent': '#b91c1c' })
    expect(before.root.children!.map((node) => node.id)).toEqual(['title', 'summary'])
  })

  it('are all or nothing, the first that can’t apply said with its place', () => {
    const before = card()
    const tried = [
      { op: 'set', node: 'title', path: 'props.lines', value: 2 },
      { op: 'remove', node: 'card-root' },
    ]
    expect(applyEdits(before, tried)).toEqual({ definition: before, problems: [{ edit: 1, message: "Edit 2 (remove): can't remove the root" }] })
    expect(applyEdits(before, [{ op: 'set', path: 'id', value: 'other' }]).problems[0]!.message).toMatch(/the widget's "id" can't be set/)
    expect(applyEdits(before, [{ op: 'explode' }]).problems[0]!.message).toMatch(/unknown op "explode": use set, add/)
    expect(applyEdits(before, 'edits').problems).toEqual([{ edit: -1, message: 'Edits must be a list' }])
  })

  it('refuse a path reaching what every object is made from, changing nothing outside the widget', () => {
    for (const path of ['props.__proto__.polluted', 'props.constructor.prototype.polluted', 'vars.__proto__']) {
      const node = path.startsWith('props') ? { node: 'title' } : {}
      expect(applyEdits(card(), [{ op: 'set', ...node, path, value: true }]).problems[0]!.message).toContain(`"${path}" isn't a path in the widget`)
    }
    expect(({} as Record<string, unknown>).polluted).toBeUndefined()
  })
})
