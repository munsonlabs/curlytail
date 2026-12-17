import { describe, expect, it } from 'vite-plus/test'
import type { Definition, LayoutDefinition } from '@curlytail/core'
import { checkChangedLayout, checkNewLayout, newLayoutRequest, slotChanges } from '@curlytail/ai/requests'
import { kit } from './fixtures'

const card: Definition = {
  version: 2,
  id: 'card',
  name: 'Card',
  match: [{ path: 'type', op: 'equals', value: 'story' }],
  variants: [{ id: 'lead' }],
  root: { id: 'r', type: 'Text' },
}
const byline: Definition = { version: 2, id: 'byline', name: 'Byline', kind: 'component', root: { id: 'r', type: 'Stack' } }
const home: LayoutDefinition = { version: 1, id: 'home', kind: 'layout', name: 'Home', columns: 12, sections: [{ slots: [{ id: 'all' }] }] }
const front = (changes: Partial<LayoutDefinition> = {}): LayoutDefinition => ({
  version: 1,
  id: 'front',
  kind: 'layout',
  name: 'Front',
  columns: 12,
  sections: [
    {
      slots: [
        { id: 'lead', span: { md: 12, lg: 8 }, widget: 'card', variant: 'lead' },
        { id: 'beside', span: { md: 12, lg: 4 } },
      ],
    },
    { repeat: true, slots: [{ id: 'band', span: { md: 6, lg: 4 } }] },
  ],
  ...changes,
})
const context = { kit, widgets: [card, byline], layouts: [home] }
const problemsOf = (checked: ReturnType<typeof checkNewLayout>) => ('problems' in checked ? checked.problems : [])
const layoutOf = (checked: ReturnType<typeof checkNewLayout>) => ('passed' in checked ? checked.passed.layout : undefined)

describe('a layout asked for', () => {
  it('sends the kit, the library’s widgets as a layout sees them, its layouts by name, and the site the prompt names', () => {
    const request = newLayoutRequest({
      prompt: 'Lay it out like example.com',
      kit,
      samples: [{ id: 'a' }],
      sampleKey: (sample) => (sample as { id: string }).id,
      widgets: [card, byline],
      layouts: [home],
    })
    expect(request.site).toBe('https://example.com')
    expect(request.widgets).toEqual([{ id: 'card', name: 'Card', match: card.match, variants: [{ id: 'lead' }] }])
    expect(request.layouts).toEqual([{ id: 'home', name: 'Home' }])
  })

  it('takes one that fits the kit and the library, at the version the studio writes', () => {
    expect(layoutOf(checkNewLayout(context, { layout: front() }))).toMatchObject({ id: 'front', sections: front().sections })
  })

  it('refuses one naming a widget the library hasn’t got, or a variant its widget hasn’t, rather than drop the slot', () => {
    const strange = front({
      sections: [
        {
          slots: [
            { id: 'lead', widget: 'poll' },
            { id: 'beside', widget: 'byline' },
            { id: 'side', widget: 'card', variant: 'huge' },
          ],
        },
      ],
    })
    expect(problemsOf(checkNewLayout(context, { layout: strange }))).toEqual([
      'Slot "lead" draws with "poll", which isn\'t one of the library\'s widgets',
      'Slot "beside" draws with "byline", which isn\'t one of the library\'s widgets',
      'Slot "side" picks variant "huge", which "card" hasn\'t got',
    ])
  })

  it('refuses one missing, one breaking the kit’s rules, or one taking an id in use', () => {
    expect(problemsOf(checkNewLayout(context, {}))).toEqual(['No layout came back.'])
    expect(problemsOf(checkNewLayout(context, { layout: front({ id: 'home' }) }))).toContain('There\'s a layout "home" already: give it another id')
    const wide = front({ sections: [{ slots: [{ id: 'lead', span: { lg: 20 } }] }] })
    expect(problemsOf(checkNewLayout(context, { layout: wide }))).toEqual([expect.stringMatching(/^Slot "lead": /)])
  })

  it('advises, once, a slot the samples never fill', () => {
    const advised = checkNewLayout({ ...context, samples: [{ id: 'a', type: 'story' }], advise: true }, { layout: front() })
    expect(problemsOf(advised)).toEqual([
      expect.stringMatching(/^Slot "beside" takes nothing from the samples/),
      expect.stringMatching(/^Slot "band"/),
    ])
    expect(advised).toMatchObject({ advice: true })
  })
})

describe('a layout changed', () => {
  const before = front({ match: [{ path: 'page', op: 'equals', value: 'home' }], widths: { card: 'full' } })

  it('keeps its id, its name and what the answer can’t say: the pages it’s for and its widths', () => {
    const checked = checkChangedLayout(context, { layout: front({ name: 'Front, again' }) }, before)
    expect(layoutOf(checked)).toMatchObject({ id: 'front', name: 'Front', match: before.match, widths: before.widths })
    expect(problemsOf(checkChangedLayout(context, { layout: front({ id: 'other' }) }, before))).toEqual([
      'Keep the layout\'s id, "front": it\'s this layout changed, not a new one',
    ])
  })

  it('says the slots it added, changed and removed', () => {
    const after = front({ sections: [{ slots: [{ id: 'lead', widget: 'card' }, { id: 'more' }] }] })
    expect(slotChanges(before, after)).toEqual({ added: ['more'], changed: ['lead'], removed: ['beside', 'band'] })
  })
})
