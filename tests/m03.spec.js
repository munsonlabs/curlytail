import { describe, expect, it, vi } from 'vitest'
import { computed, defineComponent, h, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { createKit, defineSource, provideKit, Widget } from '@curlytail/core'

const story = { id: 's1', title: 'Rail strike called off', author: { name: 'Ada' } }
const card = { id: 'card', root: { id: 'title', type: 'Text', bind: { text: 'story.title' } } }

const storySource = defineSource({
  id: 'story',
  fields: { title: { type: 'string' } },
  setup: ({ data }) => ({ title: computed(() => data.value.title) }),
})

describe('milestone 3: a kit', () => {
  it("draws a widget with what the kit's sources read from the data", () => {
    const kit = createKit({ sources: [storySource] })
    expect(mount(Widget, { props: { kit, definition: card, data: story } }).text()).toBe('Rail strike called off')
  })

  it('draws again when the data changes', async () => {
    const kit = createKit({ sources: [storySource] })
    const wrapper = mount(Widget, { props: { kit, definition: card, data: story } })
    await wrapper.setProps({ data: { ...story, title: 'Strike back on' } })
    expect(wrapper.text()).toBe('Strike back on')
  })

  it('sets a source up once per widget, the first time a binding reaches it, and never one nothing reads', () => {
    const setup = vi.fn(({ data }) => ({ title: data.value.title, summary: 'x' }))
    const unread = vi.fn(() => ({}))
    const kit = createKit({ sources: [{ id: 'story', setup }, { id: 'unread', setup: unread }] })
    const root = { id: 'card', type: 'Stack', children: [card.root, { id: 's', type: 'Text', bind: { text: 'story.summary' } }] }
    mount(Widget, { props: { kit, definition: { id: 'card', root }, data: story } })
    expect(setup).toHaveBeenCalledTimes(1)
    expect(unread).not.toHaveBeenCalled()
  })

  it("gives a source the app's context", () => {
    const appSource = { id: 'app', setup: ({ context }) => context }
    const kit = createKit({ sources: [appSource] })
    const definition = { id: 'hello', root: { id: 't', type: 'Text', bind: { text: 'app.reader' } } }
    expect(mount(Widget, { props: { kit, definition, data: {}, context: { reader: 'Ada' } } }).text()).toBe('Ada')
  })

  it('takes the kit and context provideKit gave, for every widget below', () => {
    const kit = createKit({ sources: [storySource] })
    const Page = defineComponent({
      setup() {
        provideKit(kit, {})
        return () => h(Widget, { definition: card, data: story })
      },
    })
    expect(mount(Page).text()).toBe('Rail strike called off')
  })

  it("draws a kit's own block beside the built-in ones", () => {
    const Sticker = defineComponent({ props: { label: { type: String, default: '' } }, setup: (props) => () => h('span', { class: 'badge' }, props.label) })
    const kit = createKit({ blocks: [{ type: 'Sticker', props: { label: { type: 'string', default: 'New' } }, component: Sticker }] })
    expect(mount(Widget, { props: { kit, definition: { id: 'b', root: { id: 'b', type: 'Sticker' } }, data: {} } }).text()).toBe('New')
  })
})

describe('milestone 3: defineSource', () => {
  it('calls a composable with the item under the name it expects, live, and the context', async () => {
    const useHeadline = (props, context) => ({ text: computed(() => `${context.prefix}${props.story.title}`) })
    const source = defineSource({ id: 'headline', fields: { text: { type: 'string' } }, use: useHeadline, as: 'story' })
    const data = ref(story)
    const { text } = source.setup({ data, index: ref(0), context: { prefix: '» ' } })
    expect(text.value).toBe('» Rail strike called off')
    data.value = { ...story, title: 'Back on' }
    await nextTick()
    expect(text.value).toBe('» Back on')
  })

  it('says what a source is missing, in a sentence', () => {
    expect(() => defineSource({ fields: {}, setup: () => ({}) })).toThrow('[curlytail] defineSource: needs an id')
    expect(() => defineSource({ id: 'story' })).toThrow('defineSource "story": needs setup')
    expect(() => defineSource({ id: 'story', setup: () => ({}), use: () => ({}) })).toThrow('takes setup or use, not both')
    expect(() => defineSource({ id: 'story', setup: () => ({}), fields: { title: { type: 'text' } } })).toThrow('field "title" needs a type')
  })
})

describe('milestone 3: createKit', () => {
  it('refuses two sources with one id, a reserved one, and a block with no component', () => {
    const s = { id: 'story', setup: () => ({}) }
    expect(() => createKit({ sources: [s, s] })).toThrow('two sources share the id "story"')
    expect(() => createKit({ sources: [{ id: 'item', setup: () => ({}) }] })).toThrow('"item" is the current item of a Repeat')
    expect(() => createKit({ blocks: [{ type: 'Sticker' }] })).toThrow('block "Sticker" needs a component')
    expect(() => createKit({ blocks: [{ type: 'Text', component: {} }] })).toThrow('"Text" is a built-in block')
  })

  it('checks a plain source as defineSource does', () => {
    expect(() => createKit({ sources: [{ id: 'story' }] })).toThrow('[curlytail] source "story": needs setup')
  })

  it('keeps sources in a lookup with no prototype, so "toString" is no source', () => {
    expect(createKit().sources.toString).toBeUndefined()
  })
})
