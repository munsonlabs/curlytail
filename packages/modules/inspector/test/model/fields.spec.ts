import { describe, expect, it } from 'vite-plus/test'
import { bindProp, effectiveNode, hiddenIn, isOverridden, resetField, setField, setHidden, setStyleWhen } from '@curlytail/inspector'
import { widget } from './fixtures'

const title = (definition: ReturnType<typeof widget>, variant?: string) => effectiveNode(definition, variant, 'title')!

describe('a field set on the base', () => {
  it('is set, and taken out with the field when it’s the last', () => {
    expect(title(setField(widget(), undefined, 'title', 'style', 'padding', '4px')).style).toEqual({ color: 'red', padding: '4px' })
    expect(title(setField(widget(), undefined, 'title', 'style', 'color', undefined)).style).toBeUndefined()
  })

  it('sets a state’s styles and the node’s rule', () => {
    expect(title(setField(widget(), undefined, 'title', 'hover', 'opacity', 0.8)).hover).toEqual({ opacity: 0.8 })
    expect(title(setField(widget(), undefined, 'title', 'if', undefined, 'story.saved')).if).toBe('story.saved')
  })

  it('is bound, keeping its fixed value to draw while the data has none', () => {
    const bound = title(bindProp(widget(), undefined, 'title', 'text', 'story.headline'))
    expect(bound.bind).toEqual({ text: 'story.headline' })
    expect(bound.props!.text).toBe('Hello')
    expect(title(bindProp(widget(), undefined, 'title', 'text', undefined)).bind).toBeUndefined()
  })

  it('replaces the node’s styleWhen, none taking it out', () => {
    const rule = { if: 'story.saved', style: { opacity: 0.5 } }
    expect(title(setStyleWhen(widget(), undefined, 'title', [rule])).styleWhen).toEqual([rule])
    expect(title(setStyleWhen(setStyleWhen(widget(), undefined, 'title', [rule]), undefined, 'title', []))).not.toHaveProperty('styleWhen')
  })
})

describe('a field set with a variant pinned', () => {
  it('lands in the variant’s overrides, leaving the base', () => {
    const next = setField(widget(), 'compact', 'title', 'props', 'variant', 'caption')
    expect(title(next, 'compact').props!.variant).toBe('caption')
    expect(title(next).props!.variant).toBe('title')
    expect(isOverridden(next, 'compact', 'title', 'props', 'variant')).toBe(true)
  })

  it('takes a binding away with a null over the base’s', () => {
    const bound = bindProp(widget(), undefined, 'title', 'text', 'story.headline')
    const unbound = bindProp(bound, 'compact', 'title', 'text', undefined)
    expect(unbound.variants![0]!.overrides!.title!.bind).toEqual({ text: null })
    expect(title(unbound, 'compact').bind).toEqual({})
  })

  it('changes a node’s styles and states over the base’s, one taken away a null over it', () => {
    const blue = setField(widget(), 'compact', 'title', 'style', 'color', 'blue')
    expect(title(blue, 'compact').style).toEqual({ color: 'blue' })
    expect(title(blue).style).toEqual({ color: 'red' })
    const plain = setField(widget(), 'compact', 'title', 'style', 'color', undefined)
    expect(plain.variants![0]!.overrides!.title!.style).toEqual({ color: null })
    const hovered = setField(widget(), 'compact', 'title', 'hover', 'color', 'green')
    expect(title(hovered, 'compact').hover).toEqual({ color: 'green' })
    expect(resetField(hovered, 'compact', 'title', 'hover', 'color').variants![0]!.overrides).toBeUndefined()
  })

  it('puts a variant’s own styleWhen in place of the base’s, none a null over it', () => {
    const rule = { if: 'story.saved', style: { color: 'gold' } }
    const ruled = setStyleWhen(widget(), 'compact', 'title', [rule])
    expect(title(ruled, 'compact').styleWhen).toEqual([rule])
    expect(title(ruled).styleWhen).toBeUndefined()
    expect(isOverridden(ruled, 'compact', 'title', 'styleWhen')).toBe(true)
    expect(setStyleWhen(ruled, 'compact', 'title', []).variants![0]!.overrides).toBeUndefined()
    const withBase = setStyleWhen(widget(), undefined, 'title', [rule])
    expect(setStyleWhen(withBase, 'compact', 'title', []).variants![0]!.overrides!.title!.styleWhen).toBeNull()
  })

  it('refuses what a variant can’t change: its action and its rule are the base’s', () => {
    const before = widget()
    expect(setField(before, 'compact', 'title', 'on', 'click', 'story.open')).toBe(before)
    expect(setField(before, 'compact', 'title', 'if', undefined, 'story.saved')).toBe(before)
  })

  it('resets back to the base, tidying the empty override away', () => {
    const changed = setField(widget(), 'compact', 'title', 'props', 'variant', 'caption')
    expect(resetField(changed, 'compact', 'title', 'props', 'variant').variants![0]!.overrides).toBeUndefined()
  })

  it('hides and shows a node, never the root', () => {
    const hidden = setHidden(widget(), 'compact', 'summary', true)
    expect(hiddenIn(hidden, 'compact')).toEqual(new Set(['summary']))
    expect(setHidden(hidden, 'compact', 'summary', false).variants![0]!.overrides).toBeUndefined()
    const before = widget()
    expect(setHidden(before, 'compact', 'card', true)).toBe(before)
  })
})
