import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import { mount } from '@vue/test-utils'
import { createKit, createLibraryLoader, Widget } from '@curlytail/core'
import { createPublication, FORMATS, loadLibrary, readDefinition, validateDefinition } from '@curlytail/core/editing'

// A kit's own block whose prop was `text` and is now `label`: widgets written before still say `text`.
const Sticker = defineComponent({ props: { label: { type: String, default: '' } }, setup: (props) => () => h('span', { class: 'badge' }, props.label) })
const kit = createKit({
  sources: [{ id: 'story', fields: { section: { type: 'string' } }, setup: ({ data }) => ({ section: data.value.section }) }],
  blocks: [{ type: 'Sticker', props: { label: { type: 'string', default: '', accepts: ['string'], renamedFrom: 'text' } }, component: Sticker }],
})

const written = {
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

describe('milestone 11: formats', () => {
  it('says which version of a widget this Curlytail reads, and which an editor writes', () => {
    expect(FORMATS.definition).toEqual({ read: 2, write: 2 })
  })

  it('refuses a widget from a newer Curlytail, in a sentence', () => {
    expect(validateDefinition(kit, { ...written, version: 3 })[0].message).toBe('Made with a newer Curlytail (widget version 3): this one reads up to version 2')
  })
})

describe('milestone 11: reading a definition', () => {
  it('reads a prop a block has renamed under its new name: set, bound, or in a variant', () => {
    const { definition, changes } = readDefinition(kit, written)
    expect(definition.root.children.map((node) => node.props ?? node.bind)).toEqual([{ label: 'New' }, { label: 'story.section' }])
    expect(definition.variants[0].overrides.new.props).toEqual({ label: 'Fresh' })
    expect(changes).toEqual([`Sticker's "text" is "label"`, `Sticker's "text" is "label"`, `Sticker's "text" is "label" in variant "quiet"`])
  })

  it('never changes the definition it was given, and reading what it gave changes nothing more', () => {
    const before = structuredClone(written)
    const once = readDefinition(kit, written).definition
    expect(written).toEqual(before)
    const twice = readDefinition(kit, once)
    expect(twice.definition).toBe(once)
    expect(twice.changes).toEqual([])
  })

  it('gives back the very definition when there is nothing to bring up', () => {
    const current = { version: 2, id: 'w', root: { id: 'b', type: 'Sticker', props: { label: 'New' } } }
    expect(readDefinition(kit, current).definition).toBe(current)
  })

  it("checks a widget as it's read, so an old name isn't an unknown prop", () => {
    expect(validateDefinition(kit, written)).toEqual([])
  })
})

describe('milestone 11: everything reads through it', () => {
  it('<Widget> draws a widget written with the old name', () => {
    const wrapper = mount(Widget, { props: { kit, definition: written, data: { section: 'Sport' } } })
    expect(wrapper.findAll('.badge').map((badge) => badge.text())).toEqual(['New', 'Sport'])
  })

  it('loadLibrary and the loader give it back brought up', async () => {
    expect(loadLibrary(kit, [written]).widgets[0].root.children[0].props).toEqual({ label: 'New' })
    const { files } = createPublication(kit, [written])
    const fetch = vi.fn(async (url) => ({ ok: true, json: async () => JSON.parse(files[String(url).replace('https://news.test/', '')]) }))
    const library = createLibraryLoader(kit, 'https://news.test/index.json', { fetch })
    expect((await library.load('tag')).root.children[0].props).toEqual({ label: 'New' })
  })
})
