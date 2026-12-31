import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vite-plus/test'
import { Widget } from '@curlytail/core'
import type { Definition, TreeNode } from '@curlytail/core'
import { developmentBridge } from 'example-bridge'
import type { Bridge, Story } from 'example-bridge'
import { exampleKit } from 'example-kit'

const STORY: Story = { id: 'ferry', kind: 'news', headline: 'Night ferry returns' }

const showing = (path: string): TreeNode => ({ id: 'shown', type: 'Text', bind: { text: path } })
const tapping = (action: string, arg?: string): TreeNode => ({
  id: 'tap',
  type: 'Button',
  props: { label: 'Tap' },
  on: { click: arg ? { action, arg } : action },
})

function drawn(node: TreeNode, data: Story, bridge: Bridge = developmentBridge()) {
  const definition: Definition = { version: 2, id: 'trying', root: { id: 'root', type: 'Stack', children: [node] } }
  return mount(Widget, { props: { kit: exampleKit, definition, data, context: bridge } })
}

const textOf = (path: string, data: Story, bridge?: Bridge) => drawn(showing(path), data, bridge).get('[data-node-id="shown"]').text()

describe('the kit’s sources', () => {
  it('are every one a widget can read, in the order a studio lists them, Curlytail’s own screen last', () => {
    expect(Object.keys(exampleKit.sources)).toEqual([
      'story',
      'app',
      'strings',
      'time',
      'reading',
      'labels',
      'topic',
      'related',
      'group',
      'actions',
      'event',
      'edition',
      'video',
      'gallery',
      'podcast',
      'live',
      'quote',
      'advert',
      'embed',
      'search',
      'remote',
      'timeline',
      'screen',
    ])
  })

  it('say when a story was published, how long it takes to read, in the app’s words when it has them', () => {
    const story = { ...STORY, publishedAt: new Date(Date.now() - 2 * 3_600_000).toISOString(), readSeconds: 250 }
    expect(textOf('time.ago', story)).toBe('2 hours ago')
    expect(textOf('reading.label', story)).toBe('5m read')
    expect(textOf('reading.label', story, developmentBridge({ strings: { read_time: '{time} to read' } }))).toBe('5m to read')
  })

  it('show only the flashes that haven’t expired, and the one label there’s room for', () => {
    const story = { ...STORY, breaking: true, flashes: { breaking: 'Breaking', sale: { text: 'Half price', expires: '2000-01-01' } } }
    expect(textOf('labels.label', story)).toBe('Breaking')
    const list = drawn({ id: 'flashes', type: 'Repeat', bind: { items: 'labels.flashes' }, children: [showing('item.text')] }, story)
    expect(list.findAll('[data-node-id="shown"]').map((each) => each.text())).toEqual(['Breaking'])
  })

  it('follow a term’s taxonomy, and each of a follow story’s terms on its own, through the bridge', async () => {
    const bridge = developmentBridge()
    const term = { ...STORY, kind: 'term' as const, headline: 'Waterfront Rovers', taxonomy: { teams: ['Waterfront Rovers'] } }
    await drawn(tapping('topic.toggleFollow'), term, bridge).get('button').trigger('click')
    expect(bridge.followed).toEqual({ teams: ['Waterfront Rovers'] })
    const follow = { ...STORY, kind: 'follow' as const, followTaxonomy: 'places', terms: { featured: [{ name: 'North Quay' }] } }
    const rows = drawn(
      { id: 'terms', type: 'Repeat', bind: { items: 'topic.terms' }, children: [tapping('topic.followTerm', 'item')] },
      follow,
      bridge,
    )
    await rows.get('button').trigger('click')
    expect(bridge.followed).toEqual({ teams: ['Waterfront Rovers'], places: ['North Quay'] })
  })

  it('hold a group’s stories, carried or picked from the page’s by id, and a story’s related ones', () => {
    const others: Story[] = [
      { id: 'market', kind: 'news', headline: 'Fish market reopens' },
      { id: 'regatta', kind: 'news', headline: 'Regatta day' },
    ]
    const bridge = developmentBridge({ stories: others })
    const heads = (source: string, story: Story) =>
      drawn({ id: 'list', type: 'Repeat', bind: { items: source }, children: [showing('item.headline')] }, story, bridge)
        .findAll('[data-node-id="shown"]')
        .map((each) => each.text())
    expect(heads('group.stories', { ...STORY, kind: 'group', ids: ['regatta', 'nowhere', 'market'] })).toEqual(['Regatta day', 'Fish market reopens'])
    expect(heads('related.stories', { ...STORY, related: ['market'] })).toEqual(['Fish market reopens'])
  })

  it('play a podcast in the app’s player, and say when it’s playing', async () => {
    const bridge = developmentBridge()
    const podcast = { ...STORY, kind: 'podcast' as const }
    await drawn(tapping('podcast.togglePlay'), podcast, bridge).get('button').trigger('click')
    await vi.waitFor(() => expect(textOf('podcast.isPlaying', podcast, bridge)).toBe('true'))
  })

  it('download the edition a story names, else the newest, and open it', async () => {
    const opened: string[] = []
    const bridge = developmentBridge({
      editions: [
        { id: 'tuesday', title: 'Tuesday' },
        { id: 'monday', title: 'Monday' },
      ],
      downloadStep: 1,
    })
    bridge.on('download', () => opened.push('progress'))
    const edition = { ...STORY, kind: 'edition' as const, edition: 'monday' }
    expect(textOf('edition.title', edition, bridge)).toBe('Monday')
    expect(textOf('edition.title', { ...edition, edition: undefined }, bridge)).toBe('Tuesday')
    await drawn(tapping('edition.toggleDownload'), edition, bridge).get('button').trigger('click')
    await vi.waitFor(() => expect(bridge.downloads.monday).toEqual({ progress: 1, state: 'idle' }))
    expect(textOf('edition.isDownloaded', edition, bridge)).toBe('true')
  })

  it('give an iframe its params and story on its address, as the app rewrites it', async () => {
    const bridge = developmentBridge()
    const sent = vi.spyOn(bridge, 'rewriteAddress').mockImplementation(async (url) => `${url}&signed=1`)
    const embed = { ...STORY, kind: 'iframe' as const, embed: 'https://maps.example.com/quay', params: { zoom: '12', layers: ['tides', 'buoys'] } }
    const card = drawn(showing('embed.src'), embed, bridge)
    await flushPromises()
    expect(sent).toHaveBeenCalledWith('https://maps.example.com/quay?zoom=12&layers=tides%2Cbuoys&story=ferry')
    expect(card.get('[data-node-id="shown"]').text()).toBe('https://maps.example.com/quay?zoom=12&layers=tides%2Cbuoys&story=ferry&signed=1')
  })

  it('open a search’s results page with what was asked, in any language', async () => {
    const bridge = developmentBridge()
    const opened = vi.spyOn(bridge, 'openLink')
    const search = drawn({ id: 'box', type: 'Search', on: { search: 'search.submit' } }, { ...STORY, kind: 'search' }, bridge)
    await search.get('input').setValue('café')
    await search.get('form').trigger('submit')
    expect(opened).toHaveBeenCalledWith(expect.stringMatching(/\/search\?q=caf%C3%A9&sort=newest$/))
  })

  it('open an event’s organiser’s page made whole against the page, as every link out is', async () => {
    const bridge = developmentBridge()
    const opened = vi.spyOn(bridge, 'openLink')
    const event = { ...STORY, kind: 'event' as const, link: '/events/open-studios' }
    await drawn(tapping('event.findOutMore'), event, bridge).get('button').trigger('click')
    expect(opened).toHaveBeenCalledWith(new URL('/events/open-studios', location.href).href)
  })

  it('say where on the page the widget is, and what the reader saved', () => {
    const bridge = developmentBridge({ stories: [STORY, { ...STORY, id: 'market' }] })
    bridge.toggleSave('market')
    expect(textOf('timeline.isFirst', STORY, bridge)).toBe('true')
    expect(textOf('app.savedCount', STORY, bridge)).toBe('1')
  })

  it('list the stories the reader saved, of those the page has, each unsaved by its id', async () => {
    const MARKET: Story = { id: 'market', kind: 'news', headline: 'Fish market reopens' }
    const bridge = developmentBridge({ stories: [STORY, MARKET] })
    bridge.toggleSave('market')
    bridge.toggleSave('elsewhere')
    const rows: TreeNode = {
      id: 'rows',
      type: 'Repeat',
      bind: { items: 'app.savedStories' },
      children: [{ ...tapping('actions.unsave', 'item.id'), bind: { label: 'item.headline' } }],
    }
    const list = drawn(rows, STORY, bridge)
    expect(list.findAll('button').map((button) => button.text())).toEqual(['Fish market reopens'])
    await list.get('button').trigger('click')
    await flushPromises()
    expect([[...bridge.saved], list.findAll('button')]).toEqual([['elsewhere'], []])
  })
})
