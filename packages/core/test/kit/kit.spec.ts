import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { defineComponent, h } from 'vue'
import { Widget, createKit, extendKit, provideKit } from '@curlytail/core'
import type { Block, Definition, Kit } from '@curlytail/core'
import { builtinBlocks } from '../../src/blocks/builtin'

const badge = (text: string): Block => ({
  type: 'Sticker',
  container: false,
  props: {},
  component: defineComponent({ setup: () => () => h('span', { class: 'badge' }, text) }),
})

const badged: Definition = { version: 2, id: 'badged', root: { id: 'badge', type: 'Sticker' } }
const story = { id: 'story', setup: () => ({}) }

describe('createKit', () => {
  it('keeps the built-in blocks, and a kit’s own beside them', () => {
    const kit = createKit({ blocks: [badge('New')] })
    expect(Object.keys(kit.blocks)).toEqual([...Object.keys(builtinBlocks), 'Sticker'])
    expect(mount(Widget, { props: { kit, definition: badged } }).text()).toBe('New')
  })

  it('refuses two sources with one id, and one under a name a widget reads itself', () => {
    expect(() => createKit({ sources: [story, story] })).toThrow('[curlytail] two sources share the id "story"')
    expect(() => createKit({ sources: [{ id: 'item', setup: () => ({}) }] })).toThrow('[curlytail] "item" is the current item of a Repeat')
    for (const id of ['repeat', 'state', 'props', 'fetch'])
      expect(() => createKit({ sources: [{ id, setup: () => ({}) }] })).toThrow(`[curlytail] "${id}" is`)
  })

  it('refuses a block reusing a built-in’s name, one twice, and one with no component', () => {
    expect(() => createKit({ blocks: [{ ...badge('x'), type: 'Text' }] })).toThrow('[curlytail] "Text" is a built-in block')
    expect(() => createKit({ blocks: [badge('a'), badge('b')] })).toThrow('[curlytail] two blocks share the type "Sticker"')
    expect(() => createKit({ blocks: [{ type: 'Sticker' } as Block] })).toThrow('[curlytail] block "Sticker" needs a component')
  })

  it('says what a source is missing, in a sentence', () => {
    expect(() => createKit({ sources: [{ id: 'story' } as never] })).toThrow('[curlytail] source "story": needs setup')
    expect(() => createKit({ sources: [{ id: 'my-story', setup: () => ({}) }] })).toThrow('needs an id, a name of letters and digits')
    const misspelt = { id: 'story', setup: () => ({}), fields: { title: { type: 'text' } } } as never
    expect(() => createKit({ sources: [misspelt] })).toThrow('source "story": field "title" needs a type')
  })

  it('keeps how to ask for a picture’s other sizes, refusing one that isn’t a function in a sentence', () => {
    const srcsetFor = (src: string) => `${src}?w=480 480w`
    expect(createKit({ srcsetFor }).srcsetFor).toBe(srcsetFor)
    expect(() => createKit({ srcsetFor: '?w=480' as never })).toThrow('[curlytail] srcsetFor is a function')
  })

  it('keeps sources and blocks in lookups with no prototype, so "toString" is neither', () => {
    const kit = createKit()
    expect(kit.sources.toString).toBeUndefined()
    expect(kit.blocks.toString).toBeUndefined()
  })
})

describe('a kit’s own block', () => {
  it('is drawn with its spec’s defaults, whatever its component’s are', () => {
    const Label = defineComponent({ props: { label: { type: String, default: '' } }, setup: (props) => () => h('span', props.label) })
    const kit = createKit({ blocks: [{ type: 'Label', container: false, props: { label: { type: 'string', default: 'New' } }, component: Label }] })
    expect(mount(Widget, { props: { kit, definition: { version: 2, id: 'label', root: { id: 'label', type: 'Label' } } } }).text()).toBe('New')
  })
})

describe('a kit on a page', () => {
  it('is what <Widget> needs, said in a sentence when there’s none', () => {
    expect(() => mount(Widget, { props: { definition: badged } })).toThrow('[curlytail] <Widget> needs a kit')
  })

  it('is given by provideKit to every <Widget> below, without a prop', () => {
    const kit = createKit({ blocks: [badge('Provided')] })
    const Page = defineComponent({
      setup() {
        provideKit(kit)
        return () => h('div', [h(Widget, { definition: badged }), h('section', [h(Widget, { definition: badged })])])
      },
    })
    expect(
      mount(Page)
        .findAll('.badge')
        .map((each) => each.text()),
    ).toEqual(['Provided', 'Provided'])
  })

  it('draws beside another, each widget with its own', () => {
    const drawWith = (kit: Kit) => h(Widget, { kit, definition: badged })
    const Page = defineComponent({
      setup: () => () => h('div', [drawWith(createKit({ blocks: [badge('Shop')] })), drawWith(createKit({ blocks: [badge('Feed')] }))]),
    })
    expect(
      mount(Page)
        .findAll('.badge')
        .map((each) => each.text()),
    ).toEqual(['Shop', 'Feed'])
  })
})

describe('extendKit', () => {
  it('adds sources and blocks to a kit, leaving the kit as it was', () => {
    const kit = createKit({ sources: [story] })
    const extended = extendKit(kit, { sources: [{ id: 'reader', setup: () => ({}) }], blocks: [badge('Added')] })
    expect(Object.keys(extended.sources)).toEqual(['story', 'reader', 'screen'])
    expect(extended.blocks.Sticker).toBeDefined()
    expect(Object.keys(kit.sources)).toEqual(['story', 'screen'])
    expect(kit.blocks.Sticker).toBeUndefined()
  })

  it('refuses what the kit already has, as createKit does', () => {
    const kit = createKit({ sources: [story], blocks: [badge('One')] })
    expect(() => extendKit(kit, { sources: [story] })).toThrow('two sources share the id "story"')
    expect(() => extendKit(kit, { blocks: [badge('Two')] })).toThrow('two blocks share the type "Sticker"')
    expect(() => extendKit(kit, { blocks: [{ ...badge('x'), type: 'Stack' }] })).toThrow('"Stack" is a built-in block')
  })
})
