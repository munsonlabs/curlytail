import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { describe, expect, it } from 'vite-plus/test'
import type { Definition } from '@curlytail/core'
import { CurlytailEditor, describeTest } from '@curlytail/editor'
import { BaseSelect, EditorModal } from '@curlytail/pegboard'
import { card, kit, quote, samples } from './fixtures'

const tagged = [...samples, { type: 'article', title: 'Live', tags: ['live'] }]
const mountEditor = (widgets: Definition[] = [card, quote]) =>
  mount(CurlytailEditor, { props: { kit, widgets, samples: tagged, tour: false }, attachTo: document.body })
const lastWidgets = (wrapper: ReturnType<typeof mountEditor>) => wrapper.emitted<[Definition[]]>('update:widgets')!.at(-1)![0]

// Among the editor's modals, the one for when it draws.
const modal = (wrapper: ReturnType<typeof mountEditor>) => wrapper.getComponent({ name: 'MatchModal' }).getComponent(EditorModal)

async function openRules(wrapper: ReturnType<typeof mountEditor>) {
  await wrapper.get('.preview-bar-match').trigger('click')
  await nextTick()
  return modal(wrapper)
}
// The modal's drawn outside the editor, so its parts are found as components.
const rules = (wrapper: ReturnType<typeof mountEditor>) => wrapper.findAllComponents({ name: 'MatchRule' })
const fields = (wrapper: ReturnType<typeof mountEditor>) => wrapper.getComponent({ name: 'MatchFields' })

describe('the rules of when a widget draws', () => {
  it('shows each rule, and how many of the samples they take, and nothing more', async () => {
    const wrapper = mountEditor()
    await openRules(wrapper)
    expect(fields(wrapper).get('.match-fields-taken').text()).toBe('Takes 2 of 3 samples')
    expect(fields(wrapper).find('.match-fields-words').exists()).toBe(false)
    expect(fields(wrapper).find('[data-sample-taken]').exists()).toBe(false)
    wrapper.unmount()
  })

  it('writes a rule added into its match, and takes one removed out, on Save', async () => {
    const wrapper = mountEditor()
    await openRules(wrapper)
    await fields(wrapper).get('.match-fields-add').trigger('click')
    const added = rules(wrapper)[1]!
    added.getComponent({ name: 'SuggestInput' }).vm.$emit('update:modelValue', 'tags')
    await nextTick()
    await rules(wrapper)[1]!.get('.match-rule-value input').setValue('live')
    expect(fields(wrapper).get('.match-fields-taken').text()).toBe('Takes 1 of 3 samples')
    modal(wrapper).vm.$emit('confirm')
    await nextTick()
    expect(lastWidgets(wrapper)[0]!.match).toEqual([
      { path: 'type', op: 'equals', value: 'article' },
      { path: 'tags', op: 'includes', value: 'live' },
    ])
    await openRules(wrapper)
    await rules(wrapper)[0]!.get('.match-rule-remove').trigger('click')
    modal(wrapper).vm.$emit('confirm')
    await nextTick()
    expect(lastWidgets(wrapper)[0]!.match).toEqual([{ path: 'tags', op: 'includes', value: 'live' }])
    wrapper.unmount()
  })

  it('offers the tests a path’s type allows: what a list contains, what a word is', async () => {
    const wrapper = mountEditor()
    await openRules(wrapper)
    const offered = () =>
      (rules(wrapper)[0]!.findAllComponents(BaseSelect)[0]!.props() as { items: { value: string }[] }).items.map((item) => item.value)
    expect(offered()).toEqual(['equals', 'in', 'exists'])
    rules(wrapper)[0]!.getComponent({ name: 'SuggestInput' }).vm.$emit('update:modelValue', 'tags')
    await nextTick()
    expect(offered()).toEqual(['includes', 'includesAny', 'exists'])
    wrapper.unmount()
  })
})

describe('a node’s condition', () => {
  it('is a rule over what the node can read, written as its if', async () => {
    const wrapper = mountEditor()
    await wrapper.get('[data-frame-focused] [data-node-id="summary"]').trigger('click')
    await wrapper.get('.props-panel-if button').trigger('click')
    expect(lastWidgets(wrapper)[0]!.root.children![1]!.if).toEqual({ path: 'story.title', op: 'exists' })
    await wrapper.get('.props-panel-if .match-rule-remove').trigger('click')
    expect(lastWidgets(wrapper)[0]!.root.children![1]!.if).toBeUndefined()
    wrapper.unmount()
  })
})

describe('a test in words', () => {
  it('says each of several tests, any joined by or and all by and', () => {
    expect(
      describeTest({
        any: [
          { path: 'type', op: 'equals', value: 'video' },
          { path: '!tags', op: 'includes', value: 'live' },
        ],
      }),
    ).toBe('type is video or tags doesn’t contain live')
    expect(describeTest({ all: ['title', { path: 'type', op: 'in', value: ['a', 'b'] }] })).toBe('title is set and type is one of a, b')
  })
})
