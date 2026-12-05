import { describe, expect, it } from 'vitest'
import { computed, h } from 'vue'
import { mount } from '@vue/test-utils'
import { createKit, Widget } from '@curlytail/core'
import { CONDITION_OPS, matchDefinition } from '@curlytail/core/editing'

const article = { type: 'article', title: 'Rail strike called off', tags: ['transport', 'strike'], image: 'rail.jpg' }

/** A widget that says which it is, matching what `match` says. */
const widget = (id, match) => ({ id, match, root: { id: 'name', type: 'Text', props: { text: id } } })
const picked = (data, ...definitions) => matchDefinition(data, definitions)?.id

const storySource = {
  id: 'story',
  fields: { title: { type: 'string' }, image: { type: 'string' }, isBreaking: { type: 'boolean' } },
  setup: ({ data }) => ({
    title: computed(() => data.value.title),
    image: computed(() => data.value.image),
    isBreaking: computed(() => !!data.value.breaking),
  }),
}
const kit = createKit({ sources: [storySource] })

describe('milestone 5: matching a widget to data', () => {
  it('knows five tests', () => {
    expect(CONDITION_OPS).toEqual(['equals', 'in', 'includes', 'includesAny', 'exists'])
  })

  it('picks the first definition whose match holds, reading the data by path', () => {
    const quote = widget('quote', [{ path: 'type', op: 'equals', value: 'quote' }])
    const card = widget('card', [{ path: 'type', op: 'equals', value: 'article' }])
    const any = widget('any')
    expect(picked(article, quote, card, any)).toBe('card')
    expect(picked({ type: 'video' }, quote, card, any)).toBe('any')
    expect(picked({ type: 'video' }, quote, card)).toBeUndefined()
  })

  it('tests a value is in a list, a list or text includes one, includes any of several, or exists', () => {
    expect(picked(article, widget('w', [{ path: 'type', op: 'in', value: ['article', 'quote'] }]))).toBe('w')
    expect(picked(article, widget('w', [{ path: 'tags', op: 'includes', value: 'strike' }]))).toBe('w')
    expect(picked(article, widget('w', [{ path: 'title', op: 'includes', value: 'strike' }]))).toBe('w')
    expect(picked(article, widget('w', [{ path: 'tags', op: 'includesAny', value: ['sport', 'transport'] }]))).toBe('w')
    expect(picked(article, widget('w', [{ path: 'image', op: 'exists' }]))).toBe('w')
    expect(picked(article, widget('w', [{ path: 'video', op: 'exists' }]))).toBeUndefined()
  })

  it('negates a test with a ! before its path, and holds only when every test in match does', () => {
    expect(picked(article, widget('w', [{ path: '!image', op: 'exists' }]))).toBeUndefined()
    const both = [
      { path: 'type', op: 'equals', value: 'article' },
      { path: 'tags', op: 'includes', value: 'sport' },
    ]
    expect(picked(article, widget('w', both))).toBeUndefined()
  })

  it('takes any and all, nested, as one test', () => {
    const either = { any: [{ path: 'type', op: 'equals', value: 'quote' }, { all: ['image', { path: 'tags', op: 'includes', value: 'strike' }] }] }
    expect(picked(article, widget('w', [either]))).toBe('w')
    expect(picked({ ...article, image: undefined }, widget('w', [either]))).toBeUndefined()
  })
})

const drawStory = (root, data) => mount(Widget, { props: { kit, definition: { id: 'card', root }, data } })

describe("milestone 5: a node's if", () => {
  it('draws a node only while the path it names is truthy, or falsy with a !', () => {
    const root = {
      id: 'card',
      type: 'Stack',
      children: [
        { id: 'image', type: 'Text', if: 'story.image', bind: { text: 'story.image' } },
        { id: 'none', type: 'Text', if: '!story.image', props: { text: 'No picture' } },
      ],
    }
    expect(drawStory(root, article).text()).toBe('rail.jpg')
    expect(drawStory(root, { title: 'Words only' }).text()).toBe('No picture')
  })

  it('reads a condition through the kit, as a binding does', () => {
    const root = { id: 'flag', type: 'Text', if: { path: 'story.isBreaking', op: 'equals', value: true }, props: { text: 'Breaking' } }
    expect(drawStory(root, { breaking: true }).text()).toBe('Breaking')
    expect(drawStory(root, {}).find('p').exists()).toBe(false)
  })
})

describe('milestone 5: <Widget :definitions>', () => {
  const quote = widget('quote', [{ path: 'type', op: 'equals', value: 'quote' }])
  const card = widget('card', [{ path: 'type', op: 'equals', value: 'article' }])

  it('draws the first whose match holds, and picks again when the data changes', async () => {
    const wrapper = mount(Widget, { props: { kit, definitions: [quote, card], data: article } })
    expect(wrapper.get('[data-widget]').attributes('data-widget')).toBe('card')
    await wrapper.setProps({ data: { type: 'quote' } })
    expect(wrapper.text()).toBe('quote')
  })

  it('draws its fallback slot when none matches', () => {
    const wrapper = mount(Widget, {
      props: { kit, definitions: [quote, card], data: { type: 'video' } },
      slots: { fallback: ({ data }) => h('em', `No widget for a ${data.type}`) },
    })
    expect(wrapper.find('[data-widget]').exists()).toBe(false)
    expect(wrapper.text()).toBe('No widget for a video')
  })
})
