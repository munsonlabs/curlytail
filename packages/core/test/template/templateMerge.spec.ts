import { describe, expect, it } from 'vite-plus/test'
import { createKit } from '@curlytail/core'
import type { Definition, TreeNode } from '@curlytail/core'
import {
  compareWithTemplate,
  copyFromTemplate,
  mergeWithTemplate,
  rebaseOnTemplate,
  templateUpdate,
  validateDefinition,
  withoutTemplate,
} from '@curlytail/core/editing'

const kit = createKit()

const story: Definition = {
  version: 2,
  id: 'story',
  name: 'Story',
  root: {
    id: 'card',
    type: 'Stack',
    children: [
      { id: 'title', type: 'Text', props: { text: 'Rail strike' } },
      { id: 'note', type: 'Text', props: { text: 'Updated hourly' } },
      { id: 'go', type: 'Button', props: { label: 'Read' } },
    ],
  },
  variants: [{ id: 'quiet', overrides: { title: { style: { color: 'gray' } } } }],
}

type Change = (definition: Definition) => Definition

const node = (definition: Definition, id: string): TreeNode => definition.root.children!.find((each) => each.id === id)!
const withNode =
  (id: string, change: (node: TreeNode) => TreeNode | undefined): Change =>
  (definition) => ({
    ...definition,
    root: {
      ...definition.root,
      children: definition.root.children!.flatMap((each) => (each.id === id ? (change(each) ?? []) : [each])),
    },
  })
const setProp = (id: string, name: string, value: unknown) => withNode(id, (each) => ({ ...each, props: { ...each.props, [name]: value } }))
const takeOut = (id: string) => withNode(id, () => undefined)
const reorder =
  (...ids: string[]): Change =>
  (definition) => ({
    ...definition,
    root: { ...definition.root, children: ids.map((id) => node(definition, id)) },
  })
const quietColour =
  (color: string): Change =>
  (definition) => ({
    ...definition,
    variants: [{ id: 'quiet', overrides: { title: { style: { color } } } }],
  })

const copy = copyFromTemplate(story)
const edit = (...changes: Change[]) => changes.reduce((each, change) => change(each), copy)
const later = (...changes: Change[]) => changes.reduce((each, change) => change(each), story)

describe('an edited copy compared with its changed template widget', () => {
  it('names what each side changed, prop by prop, and no clash where they changed different things', () => {
    const draft = edit(setProp('title', 'text', 'Rail strike over'))
    const widget = later(setProp('go', 'label', 'Read on'))
    const { template, library, clashes } = compareWithTemplate(kit, draft, widget)
    expect(template).toEqual([{ kind: 'changed', node: 'go', field: 'props.label', says: 'Changed Button "go"\'s "label" from "Read" to "Read on"' }])
    expect(library).toEqual([
      { kind: 'changed', node: 'title', field: 'props.text', says: 'Changed Text "title"\'s "text" from "Rail strike" to "Rail strike over"' },
    ])
    expect(clashes).toEqual([])
  })

  it('names a node each side added, took out or moved', () => {
    const draft = edit(reorder('note', 'title', 'go'))
    const widget = later(takeOut('note'), (each) => ({
      ...each,
      root: { ...each.root, children: [...each.root.children!, { id: 'byline', type: 'Text', props: { text: 'By Ann' } }] },
    }))
    const { template, library } = compareWithTemplate(kit, draft, widget)
    expect(template.map((change) => change.says)).toEqual(['Took out Text "note"', 'Added Text "byline"'])
    expect(library).toEqual([{ kind: 'moved', node: 'note', says: 'Moved Text "note"' }])
  })

  it('names a clash where both changed the same prop differently, and none where they changed it alike', () => {
    const draft = edit(setProp('go', 'label', 'Open'), setProp('title', 'text', 'Strike off'))
    const widget = later(setProp('go', 'label', 'Read on'), setProp('title', 'text', 'Strike off'))
    expect(compareWithTemplate(kit, draft, widget).clashes).toEqual([
      {
        id: '[null,"go","props","label"]',
        kind: 'changed',
        node: 'go',
        field: 'props.label',
        says: 'Both changed Button "go"\'s "label"',
        template: '"Read on"',
        library: '"Open"',
      },
    ])
  })

  it('names a variant’s override changed on each side, and a clash when it’s the same one', () => {
    const { template, clashes } = compareWithTemplate(kit, edit(quietColour('silver')), later(quietColour('black')))
    expect(template).toEqual([
      {
        kind: 'changed',
        node: 'title',
        variant: 'quiet',
        field: 'style.color',
        says: 'Changed Text "title"\'s "color" style in variant "quiet" from "gray" to "black"',
      },
    ])
    expect(clashes.map((clash) => [clash.says, clash.template, clash.library])).toEqual([
      ['Both changed Text "title"\'s "color" style in variant "quiet"', '"black"', '"silver"'],
    ])
  })

  it('names a clash where one side took out a node the other changed', () => {
    const { clashes } = compareWithTemplate(kit, edit(setProp('note', 'text', 'Every hour')), later(takeOut('note')))
    expect(clashes).toEqual([
      {
        id: '[null,"note","id",null]',
        kind: 'removed',
        node: 'note',
        says: 'The template took out Text "note", which this library changed',
        template: 'Taken out',
        library: 'Kept, as changed',
      },
    ])
  })

  it('names a clash where both moved the same node to different places', () => {
    const { clashes } = compareWithTemplate(kit, edit(reorder('go', 'title', 'note')), later(reorder('title', 'go', 'note')))
    expect(clashes).toEqual([
      expect.objectContaining({ kind: 'moved', node: 'go', template: 'In Stack "card", after Text "title"', library: 'First in Stack "card"' }),
    ])
  })

  it('takes a copy that isn’t from the template as a programmer’s mistake', () => {
    expect(() => compareWithTemplate(kit, story, story)).toThrow('[curlytail] "story" isn\'t a copy of a template widget')
  })
})

describe('an edited copy merged with its changed template widget', () => {
  it('applies every change of either side that doesn’t clash, and rebases on the template’s widget now', () => {
    const draft = edit(setProp('title', 'text', 'Rail strike over'), quietColour('silver'))
    const widget = later(setProp('go', 'label', 'Read on'))
    const { definition, unpicked, errors } = mergeWithTemplate(kit, draft, widget)
    expect(node(definition, 'title').props).toEqual({ text: 'Rail strike over' })
    expect(node(definition, 'go').props).toEqual({ label: 'Read on' })
    expect(definition.variants).toEqual([{ id: 'quiet', overrides: { title: { style: { color: 'silver' } } } }])
    expect(unpicked).toEqual([])
    expect(errors).toEqual([])
    expect(definition.template).toEqual(copyFromTemplate(widget).template)
    expect(templateUpdate(definition, [widget])).toBeUndefined()
  })

  it('leaves each clash for a pick, this library’s until it’s picked, and the template’s when it is', () => {
    const draft = edit(setProp('go', 'label', 'Open'))
    const widget = later(setProp('go', 'label', 'Read on'))
    const unpicked = mergeWithTemplate(kit, draft, widget)
    expect(unpicked.unpicked.map((clash) => clash.id)).toEqual(['[null,"go","props","label"]'])
    expect(node(unpicked.definition, 'go').props).toEqual({ label: 'Open' })
    const picked = mergeWithTemplate(kit, draft, widget, { '[null,"go","props","label"]': 'template' })
    expect(picked.unpicked).toEqual([])
    expect(node(picked.definition, 'go').props).toEqual({ label: 'Read on' })
  })

  it('keeps a node one side moved where it moved it, and a node the other added after the one before it', () => {
    const draft = edit(reorder('go', 'title', 'note'))
    const widget = later((each) => ({
      ...each,
      root: {
        ...each.root,
        children: [node(each, 'title'), { id: 'byline', type: 'Text', props: { text: 'By Ann' } }, node(each, 'note'), node(each, 'go')],
      },
    }))
    const { definition } = mergeWithTemplate(kit, draft, widget)
    expect(definition.root.children!.map((each) => each.id)).toEqual(['go', 'title', 'byline', 'note'])
  })

  it('takes out a node one side took out and the other didn’t change, with its overrides', () => {
    const draft = edit(setProp('go', 'label', 'Open'))
    const widget = later(takeOut('title'), (each) => ({ ...each, variants: [{ id: 'quiet' }] }))
    const { definition, errors } = mergeWithTemplate(kit, draft, widget)
    expect(definition.root.children!.map((each) => each.id)).toEqual(['note', 'go'])
    expect(definition.variants).toEqual([{ id: 'quiet' }])
    expect(errors).toEqual([])
  })

  it('takes out, or keeps as changed, a node one side took out and the other changed, as picked', () => {
    const draft = edit(setProp('note', 'text', 'Every hour'), quietColour('silver'))
    const widget = later(takeOut('note'))
    const clash = '[null,"note","id",null]'
    expect(node(mergeWithTemplate(kit, draft, widget).definition, 'note').props).toEqual({ text: 'Every hour' })
    const taken = mergeWithTemplate(kit, draft, widget, { [clash]: 'template' }).definition
    expect(taken.root.children!.map((each) => each.id)).toEqual(['title', 'go'])
    expect(taken.variants).toEqual([{ id: 'quiet', overrides: { title: { style: { color: 'silver' } } } }])
  })

  it('keeps a node this library took out as the template changed it, when the template’s is picked', () => {
    const draft = edit(takeOut('go'))
    const widget = later(setProp('go', 'label', 'Read on'))
    const clash = '[null,"go","id",null]'
    expect(compareWithTemplate(kit, draft, widget).clashes.map((each) => each.says)).toEqual([
      'This library took out Button "go", which the template changed',
    ])
    expect(mergeWithTemplate(kit, draft, widget).definition.root.children!.map((each) => each.id)).toEqual(['title', 'note'])
    const kept = mergeWithTemplate(kit, draft, widget, { [clash]: 'template' }).definition
    expect(node(kept, 'go').props).toEqual({ label: 'Read on' })
    expect(kept.root.children!.map((each) => each.id)).toEqual(['title', 'note', 'go'])
  })

  it('puts a node both moved where the side picked put it', () => {
    const draft = edit(reorder('go', 'title', 'note'))
    const widget = later(reorder('title', 'go', 'note'))
    const order = (picks: Record<string, 'template' | 'library'>) =>
      mergeWithTemplate(kit, draft, widget, picks).definition.root.children!.map((each) => each.id)
    expect(order({})).toEqual(['go', 'title', 'note'])
    expect(order({ '[null,"go","place",null]': 'template' })).toEqual(['title', 'go', 'note'])
  })

  it('names what’s wrong with a merge the kit can’t draw', () => {
    const draft = edit(withNode('go', (each) => ({ ...each, type: 'Gauge' })))
    expect(mergeWithTemplate(kit, draft, later(setProp('title', 'text', 'Off'))).errors).not.toEqual([])
  })

  it('takes the template’s, or keeps the copy, each rebased so it stops asking', () => {
    const draft = edit(setProp('go', 'label', 'Open'))
    const widget = later(setProp('go', 'label', 'Read on'))
    const kept = rebaseOnTemplate(draft, widget)
    expect(withoutTemplate(kept)).toEqual(withoutTemplate(draft))
    expect(templateUpdate(kept, [widget])).toBeUndefined()
    expect(templateUpdate(copyFromTemplate(widget), [widget])).toBeUndefined()
    expect(validateDefinition(kit, kept)).toEqual([])
  })
})
