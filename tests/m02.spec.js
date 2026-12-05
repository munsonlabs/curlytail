import { describe, expect, it } from 'vitest'
import { ref } from 'vue'
import { parsePath, readPath } from '@curlytail/core/editing'
import { draw } from './draw.js'

describe('milestone 2: reading values', () => {
  it('splits a path into its source and keys, and notes a !', () => {
    expect(parsePath('story.author.name')).toEqual({ negate: false, source: 'story', keys: ['author', 'name'] })
    expect(parsePath('!story.isSaved')).toEqual({ negate: true, source: 'story', keys: ['isSaved'] })
  })

  it('reads through objects and refs, and gives undefined past a missing value', () => {
    expect(readPath({ author: { name: 'Ada' } }, ['author', 'name'])).toBe('Ada')
    expect(readPath(ref({ author: ref({ name: 'Ada' }) }), ['author', 'name'])).toBe('Ada')
    expect(readPath({ author: null }, ['author', 'name'])).toBeUndefined()
  })

  it('never reads into what every object is made from', () => {
    expect(readPath({ title: 'Hi' }, ['title', 'constructor'])).toBeUndefined()
    expect(readPath({}, ['__proto__'])).toBeUndefined()
    expect(readPath({ tags: ['a', 'b'] }, ['tags', 'length'])).toBe(2)
  })
})

const drawBound = (root, story) => draw(root, { story })

describe('milestone 2: binding', () => {
  it('fills a prop from the data, over its own value', () => {
    const wrapper = drawBound({ id: 't', type: 'Text', props: { text: 'Loading' }, bind: { text: 'story.title' } }, { title: 'Rail strike off' })
    expect(wrapper.text()).toBe('Rail strike off')
  })

  it("keeps the node's own value while the data hasn't got one, and draws nothing with neither", () => {
    expect(drawBound({ id: 't', type: 'Text', props: { text: 'Loading' }, bind: { text: 'story.title' } }, {}).text()).toBe('Loading')
    expect(drawBound({ id: 't', type: 'Text', bind: { text: 'story.title' } }, {}).find('p').exists()).toBe(false)
  })
})
