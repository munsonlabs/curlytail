import { afterEach, describe, expect, it, vi } from 'vitest'
import { computed, nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { createKit, Widget } from '@curlytail/core'
import { SIZES, widthToSize } from '@curlytail/core/editing'

const storySource = {
  id: 'story',
  fields: { title: { type: 'string' }, summary: { type: 'string' }, isBreaking: { type: 'boolean' } },
  setup: ({ data }) => ({
    title: computed(() => data.value.title),
    summary: computed(() => data.value.summary),
    isBreaking: computed(() => !!data.value.breaking),
  }),
}
const kit = createKit({ sources: [storySource] })
const story = { title: 'Rail strike called off', summary: 'Unions accepted a late offer.' }

const card = (variants) => ({
  id: 'card',
  root: {
    id: 'card',
    type: 'Stack',
    children: [
      { id: 'kicker', type: 'Text', props: { text: 'Transport' } },
      { id: 'title', type: 'Text', props: { text: 'Loading' }, bind: { text: 'story.title' } },
      { id: 'summary', type: 'Text', bind: { text: 'story.summary' } },
    ],
  },
  variants,
})

const draw = (definition, props = {}) => mount(Widget, { props: { kit, definition, data: story, ...props } })
const texts = (wrapper) => wrapper.findAll('p').map((p) => p.text())

describe('milestone 6: sizes', () => {
  it('names a width narrow under 300, medium under 500, and wide from there', () => {
    expect([0, 299, 300, 499, 500, 1200].map(widthToSize)).toEqual(['narrow', 'narrow', 'medium', 'medium', 'wide', 'wide'])
    expect(SIZES).toEqual([
      { size: 'narrow', min: 0, max: 299 },
      { size: 'medium', min: 300, max: 499 },
      { size: 'wide', min: 500, max: null },
    ])
  })
})

describe('milestone 6: applying a variant', () => {
  it('draws a pinned variant, its overrides over the base, by node id', () => {
    const definition = card([{ id: 'loud', overrides: { kicker: { props: { text: 'TRANSPORT' } } } }])
    const wrapper = draw(definition, { variant: 'loud' })
    expect(texts(wrapper)[0]).toBe('TRANSPORT')
    expect(wrapper.get('[data-widget]').attributes('data-variant')).toBe('loud')
  })

  it('takes a binding away with null, leaving the node its own value', () => {
    const definition = card([{ id: 'quiet', overrides: { title: { bind: { text: null } } } }])
    expect(texts(draw(definition, { variant: 'quiet' }))[1]).toBe('Loading')
  })

  it('hides a node, and puts children in the order it names', () => {
    const definition = card([{ id: 'short', overrides: { summary: { hidden: true }, card: { order: ['title', 'kicker'] } } }])
    expect(texts(draw(definition, { variant: 'short' }))).toEqual(['Rail strike called off', 'Transport'])
  })

  it('never changes the definition it was given', () => {
    const definition = card([{ id: 'short', overrides: { summary: { hidden: true }, title: { bind: { text: null } }, card: { order: ['title'] } } }])
    const before = JSON.parse(JSON.stringify(definition))
    draw(definition, { variant: 'short' })
    expect(definition).toEqual(before)
  })
})

describe('milestone 6: picking a variant', () => {
  const breaking = { id: 'breaking', when: { if: 'story.isBreaking' }, overrides: { kicker: { props: { text: 'Breaking' } } } }

  it('picks the first variant whose rule holds, says which, and draws the base when none does', async () => {
    const wrapper = draw(card([breaking]), { data: { ...story, breaking: true } })
    expect(texts(wrapper)[0]).toBe('Breaking')
    expect(wrapper.emitted('variant').at(-1)).toEqual(['breaking'])
    await wrapper.setProps({ data: story })
    expect(texts(wrapper)[0]).toBe('Transport')
    expect(wrapper.emitted('variant').at(-1)).toEqual(['base'])
  })

  it("draws the base when it's pinned, whatever the rules say", () => {
    const wrapper = draw(card([breaking]), { data: { ...story, breaking: true }, variant: 'base' })
    expect(texts(wrapper)[0]).toBe('Transport')
  })

  describe('by the width it is drawn at', () => {
    /** A ResizeObserver that measures every element it watches as `width` wide, at once. */
    function measureAs(width) {
      vi.stubGlobal(
        'ResizeObserver',
        class {
          constructor(callback) {
            this.callback = callback
          }
          observe() {
            this.callback([{ contentRect: { width } }])
          }
          disconnect() {}
        },
      )
    }
    afterEach(() => vi.unstubAllGlobals())

    const sized = card([
      { id: 'narrow', when: { size: ['narrow'] }, overrides: { summary: { hidden: true } } },
      { id: 'roomy', when: { minWidth: 640 }, overrides: { kicker: { hidden: true } } },
    ])

    it('picks one by its size, or its minWidth', async () => {
      measureAs(240)
      const narrow = draw(sized)
      await nextTick()
      expect(narrow.emitted('variant').at(-1)).toEqual(['narrow'])
      measureAs(800)
      const wide = draw(sized)
      await nextTick()
      expect(texts(wide)).toEqual(['Rail strike called off', 'Unions accepted a late offer.'])
    })

    it('draws the base at a width no rule takes', async () => {
      measureAs(400)
      const wrapper = draw(sized)
      await nextTick()
      expect(wrapper.emitted('variant').at(-1)).toEqual(['base'])
    })
  })
})
