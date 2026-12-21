import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { computed, ref } from 'vue'
import { Widget, createKit } from '@curlytail/core'
import type { TreeNode } from '@curlytail/core'
import { readPath } from '@curlytail/core/editing'

describe('a value path', () => {
  it('reads a source, then keys into it, a leading ! the opposite', () => {
    const kit = createKit({ sources: [{ id: 'story', setup: ({ data }) => data.value }] })
    const root: TreeNode = {
      id: 'card',
      type: 'Stack',
      children: [
        { id: 'name', type: 'Text', bind: { text: 'story.author.name' } },
        { id: 'unread', type: 'Text', if: '!story.isRead', props: { text: 'New' } },
      ],
    }
    const data = { author: { name: 'Ada' }, isRead: false }
    expect(mount(Widget, { props: { kit, definition: { version: 2, id: 'card', root }, data } }).text()).toBe('AdaNew')
  })

  it('reads through objects, refs and computeds', () => {
    expect(readPath({ author: { name: 'Ada' } }, ['author', 'name'])).toBe('Ada')
    expect(readPath(ref({ author: ref({ name: 'Ada' }) }), ['author', 'name'])).toBe('Ada')
    expect(readPath({ author: computed(() => ({ name: 'Ada' })) }, ['author', 'name'])).toBe('Ada')
  })

  it('answers undefined past a missing value, never an error', () => {
    expect(readPath({ author: null }, ['author', 'name'])).toBeUndefined()
    expect(readPath({}, ['author', 'name', 'first'])).toBeUndefined()
    expect(readPath(undefined, ['title'])).toBeUndefined()
  })

  it('never reads into what every object is made from, but reads what the data has', () => {
    expect(readPath({ title: 'Hi' }, ['title', 'constructor'])).toBeUndefined()
    expect(readPath({ title: 'Hi' }, ['title', 'constructor', 'constructor'])).toBeUndefined()
    expect(readPath({}, ['__proto__'])).toBeUndefined()
    expect(readPath({ make: { prototype: 'x' } }, ['make', 'prototype'])).toBeUndefined()
    expect(readPath({ tags: ['a', 'b'] }, ['tags', 'length'])).toBe(2)
  })
})
