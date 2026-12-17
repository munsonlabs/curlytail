import { describe, expect, it } from 'vite-plus/test'
import { addNode, checkFieldHints, suggestBindings } from '@curlytail/inspector'
import type { FieldHints } from '@curlytail/inspector'
import { kit, widget } from './fixtures'

const added = (type: string, parent = 'card', props?: Record<string, unknown>, fieldHints?: FieldHints) =>
  suggestBindings(kit, addNode(widget(), parent, { id: 'new', type, ...(props && { props }) }), 'new', fieldHints)

describe('a block bound as it’s added', () => {
  it('binds a built-in block to the field its prop’s name suggests', () => {
    expect(added('Text')).toEqual({ text: 'story.headline' })
    expect(added('Image')).toEqual({ src: 'story.image', alt: 'story.headline' })
    expect(added('Repeat')).toEqual({ items: 'story.tags' })
    expect(added('Avatar')).toEqual({ src: 'story.image' })
  })

  it('reaches for the item inside a Repeat first', () => {
    expect(added('Text', 'list')).toEqual({ text: 'item.headline' })
  })

  it('binds a kit’s own block to the fields named as its props', () => {
    expect(added('Advert')).toEqual({ unit: 'advert.unit', saved: 'story.saved' })
  })

  it('leaves a prop that has a value of its own, and never guesses a boolean', () => {
    expect(added('Text', 'card', { text: 'Hello' })).toEqual({})
    expect(added('Button')).toEqual({})
  })

  it('tries an app’s own field names first', () => {
    expect(added('Repeat', 'card', undefined, { Repeat: { items: ['stories'] } })).toEqual({ items: 'story.stories' })
  })
})

describe('an app’s field hints', () => {
  it('are field names by block and prop', () => {
    expect(checkFieldHints({ Repeat: { items: ['stories'] } })).toEqual({ Repeat: { items: ['stories'] } })
    expect(() => checkFieldHints({ Repeat: { items: 'stories' } })).toThrow("fieldHints' Repeat.items is a list of field names")
    expect(() => checkFieldHints(['stories'])).toThrow('field names by block and prop')
  })
})
