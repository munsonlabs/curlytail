import { describe, expect, it } from 'vite-plus/test'
import { computed, ref } from 'vue'
import { readPath } from '@curlytail/core/editing'
import { parsePath } from '../src/definitions/paths'

describe('a value path', () => {
  it('splits into its source and keys, and notes a leading !', () => {
    expect(parsePath('story.author.name')).toEqual({ negate: false, source: 'story', keys: ['author', 'name'] })
    expect(parsePath('!story.isRead')).toEqual({ negate: true, source: 'story', keys: ['isRead'] })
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
