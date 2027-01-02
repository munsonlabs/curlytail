import { describe, expect, it } from 'vite-plus/test'
import { defineComponent, h } from 'vue'
import { mount } from '@vue/test-utils'
import { createKit, createLibraryLoader, Widget } from '@curlytail/core'
import { createPublication, hasErrors, readDefinition, validateDefinition } from '@curlytail/core/editing'
import { FORMATS } from '@curlytail/core/definitions'
import type { Definition, FetchFile } from '@curlytail/core'
import { loadPublished } from '../fixtures'

// Sticker's `text` is `label` now: widgets written before still say `text`.
const Sticker = defineComponent({
  props: { label: { type: String, default: '' } },
  setup: (props) => () => h('span', { class: 'badge' }, props.label),
})
const kit = createKit({
  sources: [{ id: 'story', fields: { section: { type: 'string' } }, setup: ({ data }) => data.value }],
  blocks: [
    {
      type: 'Sticker',
      container: false,
      props: { label: { type: 'string', default: '', accepts: ['string'], renamedFrom: 'text' } },
      component: Sticker,
    },
  ],
})

const written: Definition = {
  version: 2,
  id: 'tag',
  root: {
    id: 'row',
    type: 'Stack',
    children: [
      { id: 'new', type: 'Sticker', props: { text: 'New' } },
      { id: 'section', type: 'Sticker', bind: { text: 'story.section' } },
    ],
  },
  variants: [{ id: 'quiet', overrides: { new: { props: { text: 'Fresh' } } } }],
}

const badges = (definition: Definition, variant?: string) =>
  mount(Widget, { props: { kit, definition, variant, data: { section: 'Sport' } } })
    .findAll('.badge')
    .map((badge) => badge.text())

describe('the formats this Curlytail reads and writes', () => {
  it('say the version of a widget it reads, and the one an editor writes', () => {
    expect(FORMATS.definition).toEqual({ read: 2, write: 2 })
  })

  it('refuse a widget from a newer Curlytail, in a sentence', () => {
    expect(validateDefinition(kit, { ...written, version: 3 })[0]?.message).toBe(
      'Made with a newer Curlytail (widget version 3): this one reads up to version 2',
    )
  })
})

describe('a prop a block has renamed', () => {
  it('is read under its new name: set, bound, or in a variant’s override, each change in a sentence', () => {
    const { definition, changes } = readDefinition(kit, written)
    expect(definition.root.children?.map((node) => node.props ?? node.bind)).toEqual([{ label: 'New' }, { label: 'story.section' }])
    expect(definition.variants?.[0]?.overrides?.new?.props).toEqual({ label: 'Fresh' })
    expect(changes).toEqual([`Sticker's "text" is "label"`, `Sticker's "text" is "label"`, `Sticker's "text" is "label" in variant "quiet"`])
  })

  it('is drawn under its new name, in the base and in a variant', () => {
    expect(badges(written)).toEqual(['New', 'Sport'])
    expect(badges(written, 'quiet')).toEqual(['Fresh', 'Sport'])
  })

  it('gives way to the new name when a widget sets both', () => {
    const both: Definition = { version: 2, id: 'both', root: { id: 'b', type: 'Sticker', props: { text: 'Old', label: 'New' } } }
    expect(readDefinition(kit, both).definition.root.props).toEqual({ label: 'New' })
  })

  it('isn’t an unknown prop to validation, which checks a widget as it’s read', () => {
    expect(validateDefinition(kit, written)).toEqual([])
  })
})

describe('reading a widget', () => {
  it('never changes the widget it was given', () => {
    const before = structuredClone(written)
    readDefinition(kit, written)
    expect(written).toEqual(before)
  })

  it('answers the same for the same widget, and reading what it answered changes nothing more', () => {
    const once = readDefinition(kit, written)
    expect(readDefinition(kit, written)).toBe(once)
    const twice = readDefinition(kit, once.definition)
    expect(twice.definition).toBe(once.definition)
    expect(twice.changes).toEqual([])
  })

  it('gives back the very widget when there’s nothing to bring up', () => {
    const current: Definition = { version: 2, id: 'w', root: { id: 'b', type: 'Sticker', props: { label: 'New' } } }
    expect(readDefinition(kit, current).definition).toBe(current)
  })

  it('keeps a prop the block has dropped, for validation to name', () => {
    const dropped: Definition = { version: 2, id: 'w', root: { id: 'b', type: 'Sticker', props: { color: 'red' } } }
    expect(readDefinition(kit, dropped).definition.root.props).toEqual({ color: 'red' })
    expect(validateDefinition(kit, dropped)).toEqual([{ nodeId: 'b', message: 'Sticker has no prop "color"', severity: 'warning' }])
  })

  it('leaves one from a newer Curlytail as it is, saying why', () => {
    const newer = { ...written, version: 3 }
    expect(readDefinition(kit, newer)).toEqual({
      definition: newer,
      changes: [],
      problem: 'This widget is version 3, newer than this Curlytail reads (2)',
    })
  })
})

describe('everything that reads a widget reads it brought up', () => {
  it('the loader keeps it, and skips one from a newer Curlytail with why', async () => {
    const later = { version: 3, id: 'later', root: { id: 'b', type: 'Sticker', props: { label: 'Soon' } } }
    const { widgets, skipped } = await loadPublished(kit, createPublication(kit, [written, later]))
    expect(widgets[0]?.root.children?.[0]?.props).toEqual({ label: 'New' })
    expect(skipped).toEqual([
      { id: 'later', problems: [{ message: 'Made with a newer Curlytail (widget version 3): this one reads up to version 2' }] },
    ])
  })

  it('the loader loads it brought up', async () => {
    const { files } = createPublication(kit, [written])
    const fetch: FetchFile = async (url) => ({ ok: true, status: 200, json: async () => JSON.parse(files[new URL(url).pathname.slice(1)]!) })
    const library = createLibraryLoader(kit, 'https://example.com/index.json', { fetch })
    const loaded = await library.load('tag')
    expect(loaded?.root.children?.[0]?.props).toEqual({ label: 'New' })
    expect(hasErrors(validateDefinition(kit, loaded))).toBe(false)
  })
})
