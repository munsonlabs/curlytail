import { describe, expect, it } from 'vite-plus/test'
import { addFillWidget, fillWidgetLabel, fillWidgetsOf, removeFillWidget, setFillOnly } from '@curlytail/layouts'
import { definitions } from './fixtures'

describe('the widgets a slot takes the items of', () => {
  it('adds one beside the others, keeping the rest of the fill, and keeps it once when it’s added twice', () => {
    const fill = addFillWidget({ take: 2 }, { widget: 'story-card' })
    expect(fill).toEqual({ take: 2, widgets: [{ widget: 'story-card' }] })
    expect(addFillWidget(fill, { widget: 'story-card' })).toEqual(fill)
    expect(addFillWidget(fill, { widget: 'advert', variant: 'big' })!.widgets).toEqual([
      { widget: 'story-card' },
      { widget: 'advert', variant: 'big' },
    ])
  })

  it('takes the new variant for a widget it already has', () => {
    const fill = { widgets: [{ widget: 'story-card', variant: 'wide', only: true }] }
    expect(addFillWidget(fill, { widget: 'story-card' })).toEqual({ widgets: [{ widget: 'story-card' }] })
  })

  it('takes any item again when Any item is added, or the last widget goes', () => {
    const fill = { take: 1, widgets: [{ widget: 'story-card' }] }
    expect(addFillWidget(fill, 'any')).toEqual({ take: 1 })
    expect(removeFillWidget(fill, 'story-card')).toEqual({ take: 1 })
    expect(removeFillWidget({ widgets: [{ widget: 'story-card' }] }, 'story-card')).toBeUndefined()
    expect(fillWidgetsOf({})).toEqual([])
  })

  it('takes only the items a variant suits, and all its widget draws again; never only without a variant', () => {
    const fill = { take: 2, widgets: [{ widget: 'story-card', variant: 'wide' }, { widget: 'advert' }] }
    const only = setFillOnly(fill, 'story-card', true)
    expect(only!.widgets![0]).toEqual({ widget: 'story-card', variant: 'wide', only: true })
    expect(setFillOnly(only, 'story-card', false)).toEqual(fill)
    expect(setFillOnly(fill, 'advert', true)).toEqual(fill)
  })

  it('names an entry by its widget, and its variant after it', () => {
    expect(fillWidgetLabel({ widget: 'story-card', variant: 'wide' }, definitions)).toBe('Story card · wide')
    expect(fillWidgetLabel({ widget: 'quote' }, definitions)).toBe('quote')
  })
})
