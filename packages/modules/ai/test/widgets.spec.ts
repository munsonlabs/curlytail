import { describe, expect, it } from 'vite-plus/test'
import { FORMATS } from '@curlytail/core/definitions'
import type { Definition } from '@curlytail/core'
import { createKit } from '@curlytail/core'
import { iconBlock } from '@curlytail/core/icon'
import { checkNewWidgets, newWidgetsRequest, samplesToBuildFor } from '@curlytail/ai/requests'
import { kit, ofType, widget } from './fixtures'

const sampleKey = (sample: unknown) => (sample as { id?: string }).id
const samples = [
  { id: 'a', type: 'article' },
  { id: 'b', type: 'video' },
  { id: 'c', type: 'quote' },
]
const plain = (id: string, type: string) => widget(id, type, [])
const asked = { kit, widgets: [] as Definition[], samples, sampleKey }
const passed = (checked: ReturnType<typeof checkNewWidgets>) => ('passed' in checked ? checked.passed : undefined)
const problems = (checked: ReturnType<typeof checkNewWidgets>) => ('problems' in checked ? checked.problems : [])

describe('new widgets asked for', () => {
  it('send the kit described and its schema, the app’s guide whole, and refuse a guide that isn’t text', () => {
    const request = newWidgetsRequest({ prompt: 'A score card', ...asked, guide: { bindPath: 'seat.name' } })
    expect(request.kit.id).toBe('votes')
    expect(request.schema.type).toBe('array')
    expect(request.guide).toEqual({ bindPath: 'seat.name' })
    expect(() => newWidgetsRequest({ prompt: 'A score card', ...asked, guide: { widgetNames: ['a card'] } })).toThrow('widgetNames is text')
  })

  it('show the app’s layouts among the samples only for a library from the site’s own feed', () => {
    const fromSite = { prompt: 'Build widgets like example.com', samples, sampleKey, samplesUrls: ['https://app.example.com/feed.json'] }
    const large = { id: 'layout-large', type: 'article' }
    expect(samplesToBuildFor({ ...fromSite, layouts: [large] }).map(sampleKey)).toEqual(['a', 'b', 'c', 'layout-large'])
    expect(samplesToBuildFor({ ...fromSite, prompt: 'A quote card', layouts: [large] })).toEqual(samples)
    const request = newWidgetsRequest({
      ...fromSite,
      kit,
      widgets: [],
      samples: samplesToBuildFor({ ...fromSite, layouts: [large] }),
      layouts: [large],
    })
    expect([request.layouts, request.site, request.feed?.url]).toEqual([['layout-large'], 'https://example.com', 'https://app.example.com/feed.json'])
  })
})

describe('new widgets answered', () => {
  it('are asked again for a block the kit hasn’t got, each problem said at its widget', () => {
    const odd = { ...plain('article', 'article'), root: { id: 'odd', type: 'Hologram' } }
    expect(problems(checkNewWidgets(asked, { widgets: [odd] }))).toEqual([expect.stringMatching(/^"article" #odd: .*Hologram/)])
  })

  it('that pass are admitted at the version the studio writes', () => {
    const old = { id: 'article', name: 'Article', match: ofType('article'), root: { id: 'r', type: 'Text', props: { text: 'Hi' } } }
    const [taken] = passed(checkNewWidgets(asked, { widgets: [old] }))!.next
    expect(taken!.version).toBe(FORMATS.definition.write)
  })

  it('are refused with no widgets, an id in use, one another before it shadows, or one no sample draws', () => {
    expect(problems(checkNewWidgets(asked, { widgets: [] }))).toEqual(['No widgets came back.'])
    expect(problems(checkNewWidgets({ ...asked, widgets: [plain('article', 'article')] }, { widgets: [plain('article', 'video')] }))).toEqual([
      '"article": another widget has this id',
    ])
    const marked = { ...plain('video-story', 'article'), match: [...ofType('article'), { path: 'video', op: 'equals' as const, value: true }] }
    expect(
      problems(
        checkNewWidgets(
          { ...asked, samples: [...samples, { id: 'v', type: 'article', video: true }] },
          { widgets: [plain('article', 'article'), marked] },
        ),
      ),
    ).toEqual([expect.stringContaining('"article" is before it and takes the same data first')])
    expect(problems(checkNewWidgets(asked, { widgets: [plain('poll', 'poll')] }))).toEqual([
      expect.stringContaining('"poll": no sample has data its match takes'),
    ])
  })

  it('take the samples they bring that are new, refusing one with an id in use and a theme token the kit hasn’t got', () => {
    const extra = { id: 'p', type: 'poll' }
    expect(passed(checkNewWidgets(asked, { widgets: [plain('poll', 'poll')], samples: [samples[0], extra] }))!.added).toEqual([extra])
    expect(problems(checkNewWidgets(asked, { widgets: [plain('article', 'article')], samples: [{ id: 'a', type: 'other' }] }))).toEqual([
      'Sample "a": another sample has this id',
    ])
    expect(problems(checkNewWidgets(asked, { widgets: [plain('article', 'article')], theme: { '--w-glow': 'red' } }))).toEqual([
      '"theme": --w-glow isn\'t one of the kit\'s tokens',
    ])
  })

  it('for a whole library from a site’s own feed are sent back once with what nothing draws, then taken as they are', () => {
    const whole = { ...asked, prompt: 'Build widgets like example.com', samplesUrls: ['https://app.example.com/feed.json'] }
    const answer = { widgets: [plain('article', 'article')] }
    const advised = checkNewWidgets({ ...whole, advise: true }, answer)
    expect(problems(advised)).toEqual([expect.stringContaining('"type" is "video"'), expect.stringContaining('"type" is "quote"')])
    expect(advised).toMatchObject({ advice: true })
    expect(passed(checkNewWidgets(whole, answer))!.next).toHaveLength(1)
  })

  it('naming an icon the kit’s set hasn’t got are sent back once with the names nearest it', () => {
    const withIcons = createKit({ id: 'votes', blocks: [iconBlock], icons: { base: 'lucide' } })
    const card = {
      version: 2,
      id: 'card',
      match: [{ path: 'type', op: 'equals', value: 'article' }],
      root: { id: 'next', type: 'Icon', props: { name: 'arrow-rigth' } },
    } as Definition
    const asking = { kit: withIcons, widgets: [] as Definition[], samples, sampleKey, iconNames: new Set(['arrow-right']) }
    const advised = checkNewWidgets({ ...asking, advise: true }, { widgets: [card] })
    expect(problems(advised)).toEqual([
      expect.stringContaining('"next" names the icon "arrow-rigth" (name), which lucide hasn\'t got, so it draws nothing: "arrow-right"'),
    ])
    expect(advised).toMatchObject({ advice: true })
    expect(passed(checkNewWidgets(asking, { widgets: [card] }))!.next).toHaveLength(1)
  })
})
