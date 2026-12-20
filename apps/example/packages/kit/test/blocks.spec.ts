import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vite-plus/test'
import { Widget } from '@curlytail/core'
import type { Definition, TreeNode } from '@curlytail/core'
import { developmentBridge } from 'example-bridge'
import type { Bridge, Story } from 'example-bridge'
import { exampleKit } from 'example-kit'

const STORY: Story = { id: 'ferry', kind: 'news', headline: 'Night ferry returns' }

function drawn(node: TreeNode, data: Story = STORY, bridge: Bridge = developmentBridge(), definitions?: Definition[]) {
  const definition: Definition = { version: 2, id: 'trying', root: { id: 'card', type: 'Card', on: { click: 'actions.open' }, children: [node] } }
  return mount(Widget, { props: { kit: exampleKit, definition, definitions, data, context: bridge } })
}

describe('the kit’s story blocks', () => {
  it('draw a story’s banner, flashes and headline, dimmed once it’s read', () => {
    const bridge = developmentBridge()
    bridge.markRead('ferry')
    const story = { ...STORY, kicker: 'Summer timetable', promo: 'From the quay', flashes: { breaking: 'Breaking' } }
    const card = drawn(
      {
        id: 'top',
        type: 'Stack',
        children: [
          { id: 'banner', type: 'StoryBanner', bind: { promo: 'story.promo', kicker: 'story.kicker' } },
          { id: 'flashes', type: 'StoryFlashes', bind: { flashes: 'labels.flashes' } },
          { id: 'headline', type: 'StoryHeadline', bind: { title: 'story.headline', read: 'story.isRead' } },
        ],
      },
      story,
      bridge,
    )
    expect([card.get('.story-banner').text(), card.get('.story-flash').text()]).toEqual(['From the quaySummer timetable', 'Breaking'])
    expect(card.get('.story-headline').classes('is-read')).toBe(true)
  })

  it('share and save from a story’s footer, and never open the story behind it', async () => {
    const opened: string[] = []
    const bridge = developmentBridge({ open: (id) => opened.push(id) })
    const share = vi.spyOn(bridge, 'share')
    const footer = drawn(
      {
        id: 'footer',
        type: 'StoryFooter',
        bind: { saved: 'story.isSaved', author: 'story.byline' },
        on: { share: 'actions.share', save: 'actions.toggleSave' },
      },
      { ...STORY, byline: 'Mara Quill', locked: true },
      bridge,
    )
    await footer.get('.footer-actions-share').trigger('click')
    await footer.get('.footer-actions-save').trigger('click')
    expect([share.mock.calls, [...bridge.saved], opened]).toEqual([[['ferry']], ['ferry'], []])
    expect(footer.get('.footer-labels').text()).toBe('Mara Quill')
  })

  it('open a related story from its row, and a sponsor from its name', async () => {
    const opened: string[] = []
    const others: Story[] = [{ id: 'market', kind: 'news', headline: 'Fish market reopens' }]
    const bridge = developmentBridge({ stories: others, open: (id) => opened.push(id) })
    const link = vi.spyOn(bridge, 'openLink')
    const story = { ...STORY, related: ['market'], sponsor: { name: 'Quay Chandlers', link: 'https://chandlers.example.com' } }
    const card = drawn(
      {
        id: 'more',
        type: 'Stack',
        children: [
          { id: 'links', type: 'StoryLinks', props: { heading: 'More on this' }, bind: { stories: 'related.stories' }, on: { open: 'actions.open' } },
          {
            id: 'sponsor',
            type: 'StorySponsor',
            bind: { name: 'labels.sponsorName', link: 'labels.hasSponsorLink' },
            on: { open: 'labels.openSponsor' },
          },
        ],
      },
      story,
      bridge,
    )
    await card.get('.story-links-link').trigger('click')
    await card.get('.story-sponsor').trigger('click')
    expect([opened, link.mock.calls]).toEqual([['market'], [['https://chandlers.example.com/']]])
  })

  it('draws another feed’s stories inline, each with the library’s widget for it', async () => {
    vi.stubGlobal('fetch', async () =>
      Response.json({ stories: [{ id: 'quay', kind: 'news', headline: 'Quay works begin', image: '/pictures/quay.jpg' }] }),
    )
    const each: Definition = {
      version: 2,
      id: 'each',
      match: [{ path: 'kind', op: 'equals', value: 'news' }],
      root: { id: 'line', type: 'Text', bind: { text: 'story.headline' } },
    }
    const feed = drawn({ id: 'feed', type: 'StoryFeed', props: { endpoint: 'https://feeds.example.com/quay.json' } }, STORY, developmentBridge(), [
      each,
    ])
    await vi.waitFor(() => expect(feed.get('.story-feed').text()).toBe('Quay works begin'))
    vi.unstubAllGlobals()
  })
})
