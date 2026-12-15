import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { nextTick, ref } from 'vue'
import { Widget, createKit } from '@curlytail/core'
import type { TreeNode } from '@curlytail/core'

function draw(root: TreeNode, values: Record<string, unknown>) {
  const sources = Object.entries(values).map(([id, value]) => ({ id, setup: () => value }))
  return mount(Widget, { props: { kit: createKit({ sources }), definition: { version: 2, id: 'story-card', root } } })
}

const title: TreeNode = { id: 'title', type: 'Text', props: { text: 'Loading' }, bind: { text: 'story.title' } }

describe('a bound prop', () => {
  it('draws the value at its path, over the node’s own', () => {
    expect(draw(title, { story: { title: 'Night trains return' } }).text()).toBe('Night trains return')
  })

  it('reads through the refs and computeds a source gives', () => {
    const story = ref({ author: ref({ name: 'Ada Byron' }) })
    const byline: TreeNode = { id: 'by', type: 'Text', bind: { text: 'story.author.name' } }
    expect(draw(byline, { story }).text()).toBe('Ada Byron')
  })

  it('draws again when the value changes', async () => {
    const story = ref({ title: 'First' })
    const wrapper = draw(title, { story })
    story.value = { title: 'Second' }
    await nextTick()
    expect(wrapper.text()).toBe('Second')
  })

  it('reads the negation of a path with a leading !', () => {
    const follow: TreeNode = { id: 'follow', type: 'Button', bind: { active: '!story.isRead' } }
    expect(
      draw(follow, { story: { isRead: false } })
        .get('button')
        .classes(),
    ).toContain('is-active')
    expect(
      draw(follow, { story: { isRead: true } })
        .get('button')
        .classes(),
    ).not.toContain('is-active')
  })

  it('keeps the node’s own value while the path reads nothing, and draws nothing with neither', () => {
    expect(draw(title, { story: {} }).text()).toBe('Loading')
    expect(draw(title, {}).text()).toBe('Loading')
    expect(
      draw({ id: 'title', type: 'Text', bind: { text: 'story.title' } }, {})
        .find('p')
        .exists(),
    ).toBe(false)
  })

  it('reads nothing through __proto__, constructor or prototype', () => {
    const odd: TreeNode = { id: 'odd', type: 'Text', props: { text: 'Safe' }, bind: { text: 'story.title.constructor.name' } }
    expect(draw(odd, { story: { title: 'Hi' } }).text()).toBe('Safe')
    const proto: TreeNode = { id: 'proto', type: 'Text', props: { text: 'Safe' }, bind: { text: '__proto__.constructor.name' } }
    expect(draw(proto, {}).text()).toBe('Safe')
  })
})
