import { describe, expect, it } from 'vite-plus/test'
import { effectScope, nextTick, ref } from 'vue'
import { plural } from '@/utils/plural'
import { slugify } from '@/utils/slugify'
import { usePending } from '@/composables/usePending'

/** Runs a composable as a component's setup would, so what it watches and cleans up works. */
const inScope = <Result>(setup: () => Result) => effectScope().run(setup)!

describe('plural', () => {
  it('says a count with its word, the plural after any count but one', () => {
    expect([plural(1, 'widget'), plural(0, 'widget'), plural(3, 'widget'), plural(2, 'story', 'stories')]).toEqual([
      '1 widget',
      '0 widgets',
      '3 widgets',
      '2 stories',
    ])
  })
})

describe('slugify', () => {
  it('makes a name an id: lowercase, accents dropped, one hyphen for anything else, none at the ends', () => {
    expect(slugify('Café Menu!')).toBe('cafe-menu')
    expect(slugify('  Home -- page  ')).toBe('home-page')
    expect(slugify('')).toBe('')
  })
})

describe('usePending', () => {
  it('keeps names until what it follows changes', async () => {
    const source = ref('first')
    const pending = inScope(() => usePending(source))
    pending.add('colour')
    pending.add('size')
    pending.remove('size')
    expect([pending.has('colour'), pending.has('size')]).toEqual([true, false])
    source.value = 'second'
    await nextTick()
    expect(pending.has('colour')).toBe(false)
  })
})
