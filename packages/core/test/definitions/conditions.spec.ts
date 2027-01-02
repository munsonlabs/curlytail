import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { computed } from 'vue'
import { Widget, createKit, defineSource } from '@curlytail/core'
import type { ConditionOp, Test, TreeNode } from '@curlytail/core'
import { CONDITION_OPS, validateDefinition } from '@curlytail/core/editing'
import { matchDefinition } from '@curlytail/core/definitions'

const story = { type: 'article', title: 'Rail strike called off', tags: ['transport', 'strike'], image: 'rail.jpg', score: 0 }
const conditionHolds = (test: Test, data: unknown): boolean => !!matchDefinition(data, [{ match: [test] }])
const holds = (test: Test) => conditionHolds(test, story)
const asksForList = (op: ConditionOp) =>
  validateDefinition(kit, { version: 2, id: 'card', match: [{ path: 'type', op, value: 'article' }], root: { id: 'title', type: 'Text' } }).some(
    (problem) => problem.message.includes('needs a list'),
  )

describe('a condition', () => {
  it('knows five tests, two of them taking a list', () => {
    expect(CONDITION_OPS).toEqual(['equals', 'in', 'includes', 'includesAny', 'exists'])
    expect(CONDITION_OPS.filter(asksForList)).toEqual(['in', 'includesAny'])
  })

  it('equals a value, and nothing on a missing one', () => {
    expect(holds({ path: 'type', op: 'equals', value: 'article' })).toBe(true)
    expect(holds({ path: 'type', op: 'equals', value: 'quote' })).toBe(false)
    expect(holds({ path: 'section', op: 'equals', value: 'Travel' })).toBe(false)
  })

  it('is in a list of values, and nothing on a missing one', () => {
    expect(holds({ path: 'type', op: 'in', value: ['quote', 'article'] })).toBe(true)
    expect(holds({ path: 'type', op: 'in', value: ['quote', 'video'] })).toBe(false)
    expect(holds({ path: 'section', op: 'in', value: ['Travel'] })).toBe(false)
  })

  it('includes a value, in a list or in text, and nothing on a missing value or a number', () => {
    expect(holds({ path: 'tags', op: 'includes', value: 'strike' })).toBe(true)
    expect(holds({ path: 'title', op: 'includes', value: 'strike' })).toBe(true)
    expect(holds({ path: 'tags', op: 'includes', value: 'sport' })).toBe(false)
    expect(holds({ path: 'section', op: 'includes', value: 'Travel' })).toBe(false)
    expect(holds({ path: 'score', op: 'includes', value: 0 })).toBe(false)
  })

  it('includes any of several values, and nothing on a missing one', () => {
    expect(holds({ path: 'tags', op: 'includesAny', value: ['sport', 'transport'] })).toBe(true)
    expect(holds({ path: 'tags', op: 'includesAny', value: ['sport', 'weather'] })).toBe(false)
    expect(holds({ path: 'section', op: 'includesAny', value: ['Travel'] })).toBe(false)
  })

  it('exists for anything but null or a missing value, 0 and empty text included', () => {
    expect(holds({ path: 'score', op: 'exists' })).toBe(true)
    expect(conditionHolds({ path: 'title', op: 'exists' }, { title: '' })).toBe(true)
    expect(conditionHolds({ path: 'image', op: 'exists' }, { image: null })).toBe(false)
    expect(holds({ path: 'video', op: 'exists' })).toBe(false)
  })

  it('holds for a path alone when its value is truthy', () => {
    expect(holds('image')).toBe(true)
    expect(holds('score')).toBe(false)
    expect(holds('video')).toBe(false)
  })

  it('is negated, the whole of it, by a ! before its path', () => {
    expect(holds('!video')).toBe(true)
    expect(holds({ path: '!image', op: 'exists' })).toBe(false)
    expect(holds({ path: '!tags', op: 'includes', value: 'sport' })).toBe(true)
  })

  it('reads a dotted path into the data, a text’s length too, but never __proto__ or constructor', () => {
    expect(conditionHolds({ path: 'author.name', op: 'equals', value: 'Ada Byron' }, { author: { name: 'Ada Byron' } })).toBe(true)
    expect(holds({ path: 'title.length', op: 'equals', value: 22 })).toBe(true)
    expect(holds('title.constructor')).toBe(false)
    expect(holds('__proto__')).toBe(false)
  })

  it('never holds for an op it doesn’t know, or a test with no path', () => {
    expect(holds({ path: 'type', op: 'startsWith', value: 'art' } as unknown as Test)).toBe(false)
    expect(holds({ op: 'exists' } as unknown as Test)).toBe(false)
  })
})

describe('any and all', () => {
  it('holds for any when one of its tests does, and for all when every one does', () => {
    expect(holds({ any: ['video', { path: 'type', op: 'equals', value: 'article' }] })).toBe(true)
    expect(holds({ any: ['video', 'score'] })).toBe(false)
    expect(holds({ all: ['image', { path: 'tags', op: 'includes', value: 'strike' }] })).toBe(true)
    expect(holds({ all: ['image', 'video'] })).toBe(false)
  })

  it('nests as deep as it needs', () => {
    const either: Test = {
      any: [{ path: 'type', op: 'equals', value: 'quote' }, { all: ['image', { path: 'tags', op: 'includes', value: 'strike' }] }],
    }
    expect(holds(either)).toBe(true)
    expect(conditionHolds(either, { ...story, image: undefined })).toBe(false)
  })
})

const storySource = defineSource<Partial<typeof story>>({
  id: 'story',
  setup: ({ data }) => ({ image: computed(() => data.value.image), isBreaking: computed(() => data.value.type === 'breaking') }),
})
const kit = createKit({ sources: [storySource] })
const draw = (root: TreeNode, data: unknown) => mount(Widget, { props: { kit, definition: { version: 2, id: 'card', root }, data } })

describe('a node’s if', () => {
  const card: TreeNode = {
    id: 'card',
    type: 'Stack',
    children: [
      { id: 'image', type: 'Text', if: 'story.image', bind: { text: 'story.image' } },
      { id: 'none', type: 'Text', if: '!story.image', props: { text: 'No picture' } },
    ],
  }

  it('draws the node only while its test holds', () => {
    expect(draw(card, story).text()).toBe('rail.jpg')
    expect(draw(card, { title: 'Words only' }).text()).toBe('No picture')
  })

  it('draws the node given an empty one, and hides it given one of none', () => {
    expect(draw({ id: 'shown', type: 'Text', if: '', props: { text: 'Shown' } }, story).text()).toBe('Shown')
    expect(draw({ id: 'hidden', type: 'Text', if: { any: [] }, props: { text: 'Hidden' } }, story).text()).toBe('')
  })

  it('draws none of a hidden node’s children', () => {
    const hidden: TreeNode = {
      id: 'outer',
      type: 'Stack',
      if: 'story.isBreaking',
      children: [{ id: 'inner', type: 'Text', props: { text: 'Breaking' } }],
    }
    expect(draw(hidden, story).find('[data-node-id]').exists()).toBe(false)
    expect(draw(hidden, { type: 'breaking' }).text()).toBe('Breaking')
  })

  it('reads its paths through the kit’s sources, as a binding does', () => {
    const flag: TreeNode = { id: 'flag', type: 'Text', if: { path: 'story.isBreaking', op: 'equals', value: true }, props: { text: 'Breaking' } }
    expect(draw(flag, { type: 'breaking' }).text()).toBe('Breaking')
    expect(draw(flag, story).find('p').exists()).toBe(false)
  })
})

describe('a condition on data', () => {
  it('reads the data as it came, never a source by the path’s first name', () => {
    expect(conditionHolds('story.image', { story: { image: 'rail.jpg' } })).toBe(true)
    expect(conditionHolds('story.image', story)).toBe(false)
  })
})
