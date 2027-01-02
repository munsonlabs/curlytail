import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vite-plus/test'
import { Widget } from '@curlytail/core'
import { matchDefinition } from '@curlytail/core/definitions'
import { developmentBridge } from 'example-bridge'
import type { Bridge, Story } from 'example-bridge'
import { exampleKit, widgets } from 'example-kit'

const drawn = (data: Story, bridge: Bridge = developmentBridge()) =>
  mount(Widget, { props: { kit: exampleKit, definitions: widgets, data, context: bridge } })

const node = (card: ReturnType<typeof drawn>, id: string) => card.get(`[data-node-id="${id}"]`)

const story = (kind: Story['kind'], more: Partial<Story> = {}): Story => ({ id: kind, kind, headline: `A ${kind}`, ...more })

describe('the story widgets', () => {
  it('each draw their kind of story', () => {
    const kinds: Story['kind'][] = [
      'live',
      'live-updates',
      'video',
      'gallery',
      'photo',
      'podcast',
      'event',
      'quote',
      'section',
      'link',
      'term',
      'follow',
      'search',
    ]
    expect(kinds.map((kind) => matchDefinition(story(kind), widgets)?.id)).toEqual([
      'live-blog',
      'live-updates',
      'video-tile',
      'gallery-card',
      'gallery-card',
      'podcast-row',
      'event-card',
      'pull-quote',
      'section-header',
      'external-link',
      'term',
      'follow',
      'search',
    ])
  })

  it('draw a live blog’s latest posts under its Live badge', () => {
    const live = story('live', {
      section: 'Weather',
      updates: [
        { time: '2026-06-01T10:00:00Z', text: 'The sea wall is closed.' },
        { time: '2026-06-01T11:00:00Z', text: 'Gusts of 60mph at the point.' },
      ],
    })
    const card = drawn(live)
    expect([card.get('.kicker').text(), card.findAll('[data-node-id="update-text"]').map((each) => each.text())]).toEqual([
      'Live',
      ['Gusts of 60mph at the point.', 'The sea wall is closed.'],
    ])
  })

  it('count a gallery’s photos, and open the app’s gallery at the one tapped', async () => {
    const bridge = developmentBridge()
    const gallery = vi.spyOn(bridge, 'openGallery')
    const photos = [{ src: 'https://picsum.photos/seed/news-a/800/500' }, { src: 'https://picsum.photos/seed/news-b/800/500', caption: 'The quay' }]
    const card = drawn(story('gallery', { photos }), bridge)
    expect(node(card, 'count').text()).toBe('2 photos')
    await card.findAll('[data-node-id="photo"]')[1]!.trigger('click')
    expect(gallery).toHaveBeenCalledWith(photos, 1)
  })

  it('play a podcast in the app’s player, a tap on its card', async () => {
    const bridge = developmentBridge()
    const card = drawn(story('podcast', { show: 'The river hour', duration: '32 min' }), bridge)
    await node(card, 'card').trigger('click')
    await vi.waitFor(() => expect(bridge.playing).toBe('podcast'))
  })

  it('put an event in the reader’s calendar, then say it’s there', async () => {
    const event = story('event', { place: 'North Quay', startsAt: '2026-07-04T18:00:00Z', endsAt: '2026-07-04T22:00:00Z' })
    const bridge = developmentBridge({ stories: [event] })
    const calendar = vi.spyOn(bridge, 'addToCalendar')
    const card = drawn(event, bridge)
    expect([node(card, 'location').text(), node(card, 'calendar').text()]).toEqual(['North Quay', 'Add to calendar'])
    await node(card, 'calendar').trigger('click')
    expect(calendar).toHaveBeenCalledWith('event')
    await flushPromises()
    const added = drawn(bridge.stories[0]!, bridge)
    expect(node(added, 'calendar').text()).toBe('In your calendar')
  })

  it('attribute a pull quote, and open a link out through the app', async () => {
    expect(
      node(drawn(story('quote', { quote: 'The lighthouse stays.', quoteBy: 'Mara Quill', quoteRole: 'Lighthouse keeper' })), 'attribution').text(),
    ).toBe('Mara Quill, Lighthouse keeper')
    const bridge = developmentBridge()
    const opened = vi.spyOn(bridge, 'openLink')
    await node(drawn(story('link', { link: 'https://tides.example.com/almanac', source: 'The Almanac' }), bridge), 'card').trigger('click')
    expect(opened).toHaveBeenCalledWith('https://tides.example.com/almanac')
  })

  it('follow a term, and a follow story’s suggestions one at a time', async () => {
    const bridge = developmentBridge()
    await node(drawn(story('term', { headline: 'Waterfront Rovers', taxonomy: { teams: ['Waterfront Rovers'] } }), bridge), 'follow').trigger('click')
    const follow = story('follow', { followTaxonomy: 'places', terms: { featured: [{ name: 'North Quay' }, { name: 'Long Steps' }] } })
    await drawn(follow, bridge).findAll('[data-node-id="term"]')[1]!.trigger('click')
    expect(bridge.followed).toEqual({ teams: ['Waterfront Rovers'], places: ['Long Steps'] })
  })
})

describe('the widgets of many stories', () => {
  const others: Story[] = [
    { id: 'market', kind: 'news', headline: 'Fish market reopens', image: 'https://picsum.photos/seed/news-market/800/500' },
    { id: 'quote', kind: 'quote', headline: 'A quote', quote: 'The lighthouse stays.' },
  ]

  it('each draw their kind of story', () => {
    const kinds: Story['kind'][] = ['group', 'catch-up', 'carousel', 'feed', 'edition', 'storefront']
    expect(kinds.map((kind) => matchDefinition(story(kind), widgets)?.id)).toEqual(['group', 'catch-up', 'carousel', 'feed', 'edition', 'storefront'])
  })

  it('draw a group’s stories each with its own widget', () => {
    const card = drawn(story('group', { ids: ['market', 'quote'] }), developmentBridge({ stories: others }))
    expect(card.findAll('.w-root').map((each) => each.attributes('data-widget'))).toEqual(['group', 'article-card', 'pull-quote'])
  })

  it('open a catch-up strip’s story from its tile', async () => {
    const opened: string[] = []
    const card = drawn(story('catch-up', { ids: ['market'] }), developmentBridge({ stories: others, open: (id) => opened.push(id) }))
    await node(card, 'item').trigger('click')
    expect(opened).toEqual(['market'])
  })

  it('download an edition from its card, and open it', async () => {
    const bridge = developmentBridge({ editions: [{ id: 'monday', title: 'Monday', cost: 'Free' }], downloadStep: 1 })
    const open = vi.spyOn(bridge, 'openEdition')
    const card = drawn(story('edition'), bridge)
    await card.get('[data-nested-node-id="download"]').trigger('click')
    await vi.waitFor(() => expect(bridge.downloads.monday).toEqual({ progress: 1, state: 'idle' }))
    await card.get('[data-nested-node-id="read"]').trigger('click')
    expect(open).toHaveBeenCalledWith('monday')
  })

  it('list every edition in a storefront, the newest large on top', () => {
    const editions = ['tuesday', 'monday', 'sunday'].map((id) => ({ id, title: id }))
    const shop = drawn(story('storefront', { headline: 'Editions' }), developmentBridge({ editions }))
    expect(shop.findAll('[data-nested-node-id="title"]').map((each) => each.text())).toEqual(['tuesday', 'monday', 'sunday'])
  })
})

describe('the embed widgets', () => {
  it('each draw their kind of story', () => {
    expect((['iframe', 'html', 'social'] as const).map((kind) => matchDefinition(story(kind), widgets)?.id)).toEqual([
      'iframe',
      'inline-html',
      'social-post',
    ])
  })

  it('embed a page at the address the app gives it', async () => {
    const card = drawn(story('iframe', { headline: 'The tide chart', embed: 'https://charts.example.com/tides', embedHeight: '400' }))
    await flushPromises()
    expect(card.get('iframe').attributes()).toMatchObject({ src: 'https://charts.example.com/tides', title: 'The tide chart' })
  })

  it('draw a social post from the story itself, linking to it', () => {
    const post = {
      author: 'Quayside Rowing Club',
      handle: '@quaysiderowing',
      text: 'Third win in a row!',
      url: 'https://social.example.com/quaysiderowing/1',
    }
    const card = drawn(story('social', { post }))
    expect([node(card, 'author').text(), node(card, 'words').text(), node(card, 'see').attributes('href')]).toEqual([
      'Quayside Rowing Club',
      'Third win in a row!',
      'https://social.example.com/quaysiderowing/1',
    ])
  })
})

describe('the advert', () => {
  const advert = story('advert', {
    taxonomy: { places: ['North Quay'] },
    advert: { unit: '/news/front', sizes: '300x250, 320x50', targeting: { section: 'news' } },
  })

  it('draws its advert stories, showing an editor what the slot would hold without an ad service', () => {
    expect(matchDefinition(advert, widgets)?.id).toBe('advert')
    const slot = drawn(advert).get('.ad-slot')
    expect([slot.text(), slot.attributes('style')]).toEqual(['Ad · /news/front · 300×250, 320×50', 'min-height: 250px;'])
  })

  it('asks the app’s ad service for it once it’s seen, with the story’s and the app’s targeting', async () => {
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(private readonly seen: (entries: { isIntersecting: boolean }[]) => void) {}
        observe = () => this.seen([{ isIntersecting: true }])
        disconnect = () => {}
      },
    )
    const shown: unknown[] = []
    const stop = vi.fn()
    const bridge = developmentBridge()
    bridge.ads = { show: (_element, request) => (shown.push(request), stop) }
    bridge.adTargeting = { app: 'example' }
    const card = drawn(advert, bridge)
    await flushPromises()
    expect(shown).toEqual([
      expect.objectContaining({ unit: '/news/front', refresh: 0, targeting: { places: ['North Quay'], section: 'news', app: 'example' } }),
    ])
    card.unmount()
    expect(stop).toHaveBeenCalled()
    vi.unstubAllGlobals()
  })
})
