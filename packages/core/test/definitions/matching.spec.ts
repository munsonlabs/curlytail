import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vite-plus/test'
import { h, nextTick, ref } from 'vue'
import { Widget, createKit } from '@curlytail/core'
import type { Definition, Test } from '@curlytail/core'
import { shadowedWidgets } from '@curlytail/core/editing'
import { matchDefinition } from '@curlytail/core/definitions'
// A match's own sentences, for shapes no widget would pass the checks before them with.
import { matchProblems } from '../../src/definitions/validate/conditions'

const widget = (id: string, match?: Test[]): Definition => ({ version: 2, id, match, root: { id: 'name', type: 'Text', props: { text: id } } })
const isArticle: Test = { path: 'type', op: 'equals', value: 'article' }
const isBreaking: Test = 'breaking'

const breaking = widget('breaking', [isArticle, isBreaking])
const article = widget('article', [isArticle])
const quote = widget('quote', [{ path: 'type', op: 'equals', value: 'quote' }])
const anything = widget('anything')

const picked = (data: unknown, ...definitions: Definition[]) => matchDefinition(data, definitions)?.id

describe('picking a definition for the data', () => {
  it('answers the first whose every match test holds, order being the only tie-break', () => {
    expect(picked({ type: 'article', breaking: true }, breaking, article, quote)).toBe('breaking')
    expect(picked({ type: 'article', breaking: true }, article, breaking, quote)).toBe('article')
    expect(picked({ type: 'article' }, breaking, article, quote)).toBe('article')
  })

  it('answers nothing when none matches', () => {
    expect(picked({ type: 'video' }, breaking, article, quote)).toBeUndefined()
    expect(picked({ type: 'video' })).toBeUndefined()
  })

  it('takes anything with a definition that has no match, so it goes last', () => {
    expect(picked({ type: 'video' }, quote, anything)).toBe('anything')
    expect(picked({ type: 'quote' }, anything, quote)).toBe('anything')
  })

  it('reads the data as it came', () => {
    const byAuthor = widget('by-author', [{ path: 'author.name', op: 'exists' }])
    expect(picked({ author: { name: 'Ada Byron' } }, byAuthor)).toBe('by-author')
    expect(picked({}, byAuthor)).toBeUndefined()
  })
})

describe('a shadowed widget', () => {
  it('is named, with the earlier one that always beats it', () => {
    const shadowed = shadowedWidgets([article, breaking, quote])
    expect([...shadowed.keys()]).toEqual(['breaking'])
    expect(shadowed.get('breaking')?.id).toBe('article')
  })

  it('is none while the narrower one comes first', () => {
    expect(shadowedWidgets([breaking, article, quote]).size).toBe(0)
  })

  it('is every one after a widget with no match, and one whose tests are an earlier one’s in another order', () => {
    expect([...shadowedWidgets([anything, quote]).keys()]).toEqual(['quote'])
    const reordered = widget('reordered', [isBreaking, { value: 'article', op: 'equals', path: 'type' } as Test])
    expect(shadowedWidgets([breaking, reordered]).get('reordered')?.id).toBe('breaking')
  })
})

describe('a match’s problems', () => {
  it('are none for a definition with no match, or a well-formed one', () => {
    expect(matchProblems(anything)).toEqual([])
    expect(matchProblems(breaking)).toEqual([])
    expect(matchProblems(widget('w', [{ any: ['image', { all: ['!video', { path: 'tags', op: 'in', value: ['a'] }] }] }]))).toEqual([])
  })

  it('say what’s wrong with a malformed test, each in a sentence, never thrown', () => {
    const malformed = {
      id: 'malformed',
      match: [
        { op: 'exists' },
        { path: 'type', op: 'startsWith', value: 'a' },
        { path: 'type', op: 'in', value: 'article' },
        { path: 'type', op: 'equals' },
        ['image', 'video'],
        { any: [] },
        { any: ['image'], all: ['video'] },
        { all: ['image', '!'] },
        42,
      ],
    }
    expect(matchProblems(malformed).map((problem) => problem.message)).toEqual([
      'Condition 1 needs a path',
      'Condition 2: "type" has an unknown test "startsWith"',
      'Condition 3: "type" needs a list of values',
      'Condition 4: "type" needs a value',
      'Condition 5: Several tests are { "any": [...] } or { "all": [...] }, not a list alone',
      'Condition 6: "any" and "all" are lists of tests, with at least one',
      'Condition 7: A test is { "any": [...] } or { "all": [...] }, not both',
      'Condition 8 needs a path',
      'Condition 9: A test is a path, a condition, or any or all of them',
    ])
  })

  it('is one for a match that isn’t a list', () => {
    expect(matchProblems({ match: { path: 'type', op: 'exists' } })).toEqual([
      { message: '"match" is a list of conditions, every one of which must hold' },
    ])
  })
})

describe('<Widget :definitions>', () => {
  const kit = createKit()

  it('draws the first whose match holds, and picks again when the data changes', async () => {
    const data = ref({ type: 'article' })
    const wrapper = mount(() => h(Widget, { kit, definitions: [quote, article], data: data.value }))
    expect(wrapper.get('[data-widget]').attributes('data-widget')).toBe('article')
    data.value = { type: 'quote' }
    await nextTick()
    expect(wrapper.get('[data-widget]').attributes('data-widget')).toBe('quote')
  })

  it('draws its fallback slot, given the data, when none matches, or nothing without one', () => {
    const fallback = ({ data }: { data: unknown }) => h('em', `No widget for a ${(data as { type: string }).type}`)
    const withFallback = mount(Widget, { props: { kit, definitions: [quote, article], data: { type: 'video' } }, slots: { fallback } })
    expect(withFallback.find('[data-widget]').exists()).toBe(false)
    expect(withFallback.text()).toBe('No widget for a video')
    expect(mount(Widget, { props: { kit, definitions: [quote], data: { type: 'video' } } }).text()).toBe('')
  })

  it('draws its definition when given one, whatever the definition’s match says', () => {
    expect(mount(Widget, { props: { kit, definition: quote, data: { type: 'article' } } }).text()).toBe('quote')
  })

  it('throws a sentence given neither a definition nor definitions', () => {
    const failed = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(() => mount(Widget, { props: { kit } })).toThrow('[curlytail] <Widget> needs a `definition`')
    failed.mockRestore()
  })
})
