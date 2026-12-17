import { describe, expect, it } from 'vite-plus/test'
import { placeItems, resolveLayout, validateLayout } from '@curlytail/core/editing'
import { homeLayout, samples, storiesKit, widgets } from 'stories-kit'

const reading = (context: Record<string, unknown>) => (path: string) => context[path.replace(/^app\./, '')]
const placed = (context: Record<string, unknown>) =>
  placeItems(resolveLayout(homeLayout, reading(context)).layout, samples, { definitions: widgets }).map(({ slot, items }) => [
    slot.id,
    items.map((item) => item.id),
  ])

describe('the home layout', () => {
  it('is a layout the kit can place, every slot and rule one it reads', () => {
    expect(validateLayout(storiesKit, homeLayout, { definitions: widgets })).toEqual([])
  })

  it('leads with the breaking story, the briefing and a quote beside it, then the rest, a feature and a pair at a time', () => {
    expect(placed({ subscriber: false })).toEqual([
      ['lead', ['rail-strike']],
      ['briefing', ['morning']],
      ['quote', ['mayor']],
      ['feature', ['harbour']],
      ['pair', ['king-tide', 'cup-final']],
      ['feature', ['rates']],
      ['pair', ['festival', 'allotments']],
    ])
  })

  it('gives a subscriber the stories for subscribers in a band of their own, and the lead the whole width', () => {
    const subscriber = resolveLayout(homeLayout, reading({ subscriber: true }))
    expect(subscriber.variant).toBe('subscriber')
    expect(subscriber.layout.sections[0]!.slots[0]!.span).toEqual({ md: 12, lg: 12 })
    expect(placed({ subscriber: true }).find(([slot]) => slot === 'premium')).toEqual(['premium', ['harbour', 'rates']])
  })

  it('puts the briefing first for readers in home test B', () => {
    const tested = resolveLayout(homeLayout, reading({ homeTest: 'b' }))
    expect([tested.variant, tested.layout.sections[0]!.slots.map((slot) => slot.id)]).toEqual(['test-b', ['briefing', 'lead', 'quote']])
  })
})
