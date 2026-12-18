import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { describe, expect, it } from 'vite-plus/test'
import type { Definition } from '@curlytail/core'
import { CurlytailStudio, describeTest } from '@curlytail/editor'
import { BaseSelect, EditorModal } from '@curlytail/pegboard'
import { card, kit, quote, samples } from './fixtures'

const tagged = [...samples, { type: 'article', title: 'Live', tags: ['live'] }]
const mountStudio = (widgets: Definition[] = [card, quote]) =>
  mount(CurlytailStudio, { props: { kit, widgets, samples: tagged, tour: false }, attachTo: document.body })
const lastWidgets = (wrapper: ReturnType<typeof mountStudio>) => wrapper.emitted<[Definition[]]>('update:widgets')!.at(-1)![0]

// Among the studio's modals, the one for when it draws.
const modal = (wrapper: ReturnType<typeof mountStudio>) => wrapper.getComponent({ name: 'MatchModal' }).getComponent(EditorModal)

async function openRules(wrapper: ReturnType<typeof mountStudio>) {
  await wrapper.get('.preview-bar-match').trigger('click')
  await nextTick()
  return modal(wrapper)
}
// The modal's drawn outside the studio, so its parts are found as components.
const rules = (wrapper: ReturnType<typeof mountStudio>) => wrapper.findAllComponents({ name: 'MatchRule' })
const fields = (wrapper: ReturnType<typeof mountStudio>) => wrapper.getComponent({ name: 'MatchFields' })

describe('the rules of when a widget draws', () => {
  it('reads its match back in words, and the samples it takes', async () => {
    const wrapper = mountStudio()
    await openRules(wrapper)
    expect(fields(wrapper).get('.match-fields-words').text()).toBe('Data whose type is article')
    expect(
      fields(wrapper)
        .findAll('[data-sample-taken]')
        .map((row) => row.attributes('data-sample-taken')),
    ).toEqual(['false', 'true', 'true'])
    expect(rules(wrapper)[0]!.text()).toContain('Takes 2 of 3 samples')
    wrapper.unmount()
  })

  it('writes a rule added into its match, and takes one removed out, on Save', async () => {
    const wrapper = mountStudio()
    await openRules(wrapper)
    await fields(wrapper).get('.match-fields-add').trigger('click')
    const added = rules(wrapper)[1]!
    added.getComponent({ name: 'SuggestInput' }).vm.$emit('update:modelValue', 'tags')
    await nextTick()
    await rules(wrapper)[1]!.get('.match-rule-value input').setValue('live')
    expect(fields(wrapper).get('.match-fields-words').text()).toBe('Data whose type is article and tags contains live')
    expect(rules(wrapper)[1]!.text()).toContain('Takes 1 of 3 samples')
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
    const wrapper = mountStudio()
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
    const wrapper = mountStudio()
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
