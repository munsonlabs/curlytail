import { flushPromises, mount } from '@vue/test-utils'
import type { VueWrapper } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vite-plus/test'
import { defineComponent, h, nextTick, ref } from 'vue'
import { createKit, createLibraryLoader, defineContextSource, defineTheme, provideKit } from '@curlytail/core'
import type { Definition, LayoutDefinition, LayoutSection } from '@curlytail/core'
import { createPublication, validateLayout } from '@curlytail/core/editing'
import { Layout } from '@curlytail/core/layout'
import { withoutBundle } from '../fixtures'

interface Story {
  id: string
  type?: string
}

const kit = createKit({
  sources: [
    defineContextSource({ fields: { isSubscriber: { type: 'boolean' } } }),
    { id: 'story', fields: { id: { type: 'string' }, type: { type: 'string' } }, setup: ({ data }) => data.value },
  ],
  themes: [defineTheme({ id: 'brand', values: { surface: '#eef2ff' } })],
})

const storyCard: Definition = { version: 2, id: 'story', match: ['!type'], root: { id: 'title', type: 'Text', bind: { text: 'story.id' } } }
const advert: Definition = {
  version: 2,
  id: 'advert',
  match: [{ path: 'type', op: 'equals', value: 'ad' }],
  root: { id: 'ad', type: 'Text', props: { text: 'Ad' } },
}

const stories: Story[] = ['s1', 's2', 's3', 's4', 's5'].map((id) => ({ id }))
const storyIds = { item: ({ item }: { item: unknown }) => h('span', (item as Story).id) }

const layoutOf = (sections: LayoutSection[], more: Partial<LayoutDefinition> = {}): LayoutDefinition => ({
  version: 1,
  id: 'home',
  sections,
  ...more,
})

const home = layoutOf(
  [
    {
      slots: [
        { id: 'lead', span: { sm: 12, lg: 8 } },
        { id: 'side', span: { sm: 12, lg: 4 }, fill: { take: 2 } },
      ],
    },
  ],
  {
    variants: [{ id: 'subscriber', when: { if: 'app.isSubscriber' }, overrides: { lead: { span: { lg: 12 } } } }],
  },
)

const cellTexts = (wrapper: VueWrapper) => wrapper.findAll('.w-layout-cell').map((cell) => [cell.attributes('data-slot'), cell.text()])

describe('<Layout>', () => {
  it('draws each slot’s items in its cell, each by the widget that matches it', () => {
    const wrapper = mount(Layout, { props: { kit, layout: home, items: stories, definitions: [storyCard] } })
    expect(cellTexts(wrapper)).toEqual([
      ['lead', 's1'],
      ['side', 's2s3'],
    ])
    expect(wrapper.findAll('[data-widget="story"]')).toHaveLength(3)
  })

  it('draws two items of one id in a cell as two, as a feed page overlapping the last can give', async () => {
    const warned = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const items = ref<Story[]>(stories)
    const wrapper = mount(() => h(Layout, { kit, layout: home, items: items.value }, storyIds))
    items.value = [{ id: 's1' }, { id: 's4' }, { id: 's4' }]
    await nextTick()
    expect(cellTexts(wrapper)).toEqual([
      ['lead', 's1'],
      ['side', 's4s4'],
    ])
    expect(warned).not.toHaveBeenCalled()
    warned.mockRestore()
  })

  it('spans each cell its slot’s columns at the screen it’s drawn on, a desktop until it’s measured', () => {
    const wrapper = mount(Layout, { props: { kit, layout: home, items: stories }, slots: storyIds })
    expect(wrapper.get('.w-layout').attributes('data-breakpoint')).toBe('lg')
    expect(wrapper.get('[data-slot="lead"]').attributes('style')).toContain('grid-column: span 8')
  })

  it('picks its variant by the app’s context, and says which', () => {
    const drawn = (context: unknown) => mount(Layout, { props: { kit, layout: home, items: stories, context }, slots: storyIds })
    const subscriber = drawn({ isSubscriber: true })
    expect(subscriber.get('.w-layout').attributes('data-variant')).toBe('subscriber')
    expect(subscriber.get('[data-slot="lead"]').attributes('style')).toContain('grid-column: span 12')
    expect(subscriber.emitted('variant')).toEqual([['subscriber']])
    expect(drawn({ isSubscriber: false }).get('.w-layout').attributes('data-variant')).toBe('base')
  })

  it('takes its kit and context from provideKit()', () => {
    const Host = defineComponent(() => {
      provideKit(kit, { isSubscriber: true })
      return () => h(Layout, { layout: home, items: stories }, storyIds)
    })
    expect(mount(Host).get('.w-layout').attributes('data-variant')).toBe('subscriber')
  })

  it('says so when it has no kit at all', () => {
    expect(() => mount(Layout, { props: { layout: home, items: stories } })).toThrow('[curlytail] <Layout> needs a kit')
  })

  it('hands its item slot the widget a slot pins and the variant it draws in', () => {
    const pinning = layoutOf([{ slots: [{ id: 'lead', widget: 'story', variant: 'large' }, { id: 'rest' }] }])
    const wrapper = mount(Layout, {
      props: { kit, layout: pinning, items: stories, definitions: [storyCard] },
      slots: { item: ({ item, definition, variant }) => h('span', `${(item as Story).id}:${definition?.id ?? '-'}:${variant ?? '-'}`) },
    })
    expect(cellTexts(wrapper)).toEqual([
      ['lead', 's1:story:large'],
      ['rest', 's2:-:-'],
    ])
  })

  it('draws a full-width item across every column, in a cell of its own', () => {
    const feed = [{ id: 'a' }, { id: 'ad1', type: 'ad' }, { id: 'b' }]
    const grid = layoutOf([{ repeat: true, slots: [{ id: 'card', span: { sm: 6 }, fill: { take: 2 } }] }], { widths: { advert: 'full' } })
    const wrapper = mount(Layout, { props: { kit, layout: grid, items: feed, definitions: [advert, storyCard] }, slots: storyIds })
    const cells = wrapper.findAll('.w-layout-cell')
    expect(cells.map((cell) => [cell.text(), cell.attributes('data-full') ?? ''])).toEqual([
      ['a', ''],
      ['ad1', 'true'],
      ['b', ''],
    ])
    expect(cells[1]!.attributes('style')).toContain('grid-column: 1 / -1')
    expect(wrapper.get('.w-layout').attributes('style')).toContain('grid-auto-flow: row')
  })
})

describe('a section that stacks', () => {
  const stream = layoutOf([
    {
      repeat: true,
      stack: true,
      slots: [
        { id: 'main', span: { sm: 12, lg: 8 } },
        { id: 'aside', span: { sm: 12, lg: 4 } },
      ],
    },
  ])

  it('draws each slot as one column of its items from every pass, where its slots sit side by side', () => {
    const wrapper = mount(Layout, { props: { kit, layout: stream, items: stories }, slots: storyIds })
    expect(cellTexts(wrapper)).toEqual([
      ['main', 's1s3s5'],
      ['aside', 's2s4'],
    ])
  })

  it('stacks only a section that repeats, and says so of one that doesn’t', () => {
    expect(validateLayout(kit, stream)).toEqual([])
    const messages = (sections: LayoutSection[]) => validateLayout(kit, layoutOf(sections)).map((problem) => problem.message)
    expect(messages([{ stack: true, slots: [{ id: 'once' }] }])).toEqual(['Section 1 stacks its slots in columns only when it repeats'])
    expect(messages([{ repeat: true, stack: 'yes' as never, slots: [{ id: 'often' }] }])).toEqual([
      'Section 1 stacks its slots in columns with stack: true',
    ])
  })
})

describe('a widget not loaded yet', () => {
  const feed = [{ id: 'a' }, { id: 'ad1', type: 'ad' }]
  const grid = layoutOf([{ slots: [{ id: 'card', fill: { take: 2 } }] }], { widths: { advert: 'full' } })

  it('is placed by its match from a library’s index, asked for, and drawn when it arrives', async () => {
    const { files } = createPublication(kit, [storyCard, advert])
    const asked: string[] = []
    const fetch = vi.fn(async (url: string | URL) => {
      const path = String(url).replace('https://example.com/library/', '')
      asked.push(path.split('/').pop()!.split('.')[0]!)
      return new Response(files[path])
    })
    const library = createLibraryLoader(kit, 'https://example.com/library/index.json', { fetch })
    await library.ready
    const wrapper = mount(Layout, { props: { library, layout: grid, items: feed } })
    expect(wrapper.findAll('.w-layout-cell').map((cell) => cell.attributes('data-full') ?? '')).toEqual(['', 'true'])
    await flushPromises()
    await flushPromises()
    expect(asked).toEqual(['index', 'library'])
    expect(wrapper.findAll('[data-widget]').map((widget) => widget.attributes('data-widget'))).toEqual(['story', 'advert'])
  })

  it('is drawn by the widget the index picks, though a broader one later in it is loaded first', async () => {
    const brief: Definition = { ...storyCard, id: 'brief', match: ['!type', { path: 'id', op: 'equals', value: 'b' }] }
    const { files } = withoutBundle(createPublication(kit, [brief, storyCard]))
    const fetch = vi.fn(async (url: string | URL) => new Response(files[String(url).replace('https://example.com/library/', '')]))
    const library = createLibraryLoader(kit, 'https://example.com/library/index.json', { fetch })
    await library.load('story')
    const wrapper = mount(Layout, { props: { library, layout: grid, items: [{ id: 'b' }] } })
    await flushPromises()
    expect(wrapper.findAll('[data-widget]').map((widget) => widget.attributes('data-widget'))).toEqual(['brief'])
  })

  it('is the one a slot pins, loaded and drawn though the index picks another for its item', async () => {
    const hero: Definition = { ...storyCard, id: 'hero' }
    const { files } = withoutBundle(createPublication(kit, [storyCard, hero]))
    const asked: string[] = []
    const fetch = vi.fn(async (url: string | URL) => {
      const path = String(url).replace('https://example.com/library/', '')
      asked.push(path.split('/').pop()!.split('.')[0]!)
      return new Response(files[path])
    })
    const library = createLibraryLoader(kit, 'https://example.com/library/index.json', { fetch })
    await library.ready
    const pinned = layoutOf([{ slots: [{ id: 'lead', widget: 'hero' }] }])
    const wrapper = mount(Layout, { props: { library, layout: pinned, items: [{ id: 'a' }] } })
    await flushPromises()
    expect(asked).toEqual(['index', 'hero'])
    expect(wrapper.findAll('[data-widget]').map((widget) => widget.attributes('data-widget'))).toEqual(['hero'])
  })

  it('is placed by what placing says, and drawn only from definitions', () => {
    const wrapper = mount(Layout, {
      props: { kit, layout: grid, items: feed, definitions: [storyCard], placing: [{ id: 'advert', match: advert.match }, storyCard] },
    })
    expect(wrapper.findAll('.w-layout-cell').map((cell) => cell.attributes('data-full') ?? '')).toEqual(['', 'true'])
    expect(wrapper.findAll('[data-widget]').map((widget) => widget.attributes('data-widget'))).toEqual(['story'])
  })
})

describe('a section with a style', () => {
  const banded = (more: Partial<LayoutDefinition> = {}) =>
    layoutOf(
      [
        { slots: [{ id: 'lead' }] },
        {
          id: 'opinion',
          style: { background: 'rgb(240, 240, 255)', padding: '24px' },
          repeat: 2,
          slots: [{ id: 'pair', span: { sm: 6 }, fill: { take: 2 } }],
        },
      ],
      more,
    )
  const draw = (layout: LayoutDefinition, scheme: 'light' | 'dark' = 'light') =>
    mount(Layout, { props: { kit, layout, items: stories, scheme, theme: 'brand' }, slots: storyIds })

  it('draws a band behind its cells, one each pass, and none for a section without one', () => {
    const wrapper = draw(banded())
    const bands = wrapper.findAll('.w-layout-band.is-styled')
    expect(bands.map((band) => band.text())).toEqual(['s2s3', 's4s5'])
    expect(bands[0]!.attributes('style')).toContain('background: rgb(240, 240, 255)')
    expect(bands[0]!.attributes('style')).toContain('padding: 24px')
    expect(wrapper.findAll('.w-layout-band:not(.is-styled)').map((band) => band.text())).toEqual(['s1'])
  })

  it('reads the theme its widgets draw in, in its scheme', () => {
    const light = draw(banded()).get('.w-layout').attributes('style')
    expect(light).toContain('--w-surface: #eef2ff')
    expect(light).toContain('color-scheme: light')
    expect(draw(banded(), 'dark').get('.w-layout').attributes('style')).toContain('color-scheme: dark')
  })

  it('takes a variant’s style over its own, by its id', () => {
    const dark = banded({
      variants: [{ id: 'dark', when: { if: 'app.isSubscriber' }, overrides: { opinion: { style: { background: 'black', color: 'white' } } } }],
    })
    const style = mount(Layout, { props: { kit, layout: dark, items: stories, context: { isSubscriber: true } }, slots: storyIds })
      .get('.w-layout-band.is-styled')
      .attributes('style')
    expect(style).toContain('background: black')
    expect(style).toContain('color: white')
    expect(style).toContain('padding: 24px')
  })

  it('sets only how its band looks, never anything that loads, and is checked so', () => {
    const sneaky = banded()
    sneaky.sections[1]!.style = { background: 'url(https://example.com/pixel.gif)', 'grid-column': 'span 2', color: 'navy' }
    const style = draw(sneaky).get('.w-layout-band.is-styled').attributes('style')
    expect(style).not.toContain('url(')
    expect(style).not.toContain('span 2')
    expect(style).toContain('color: navy')
    expect(validateLayout(kit, sneaky).map((problem) => problem.message)).toEqual([
      "A section's background must be a CSS value that loads nothing",
      'A section\'s style can\'t set "grid-column": it sets background, color, padding, border-radius',
    ])
  })

  it('is overridden only in its style', () => {
    const overridden = banded({ variants: [{ id: 'v', overrides: { opinion: { repeat: 3 } as never } }] })
    expect(validateLayout(kit, overridden).map((problem) => problem.message)).toEqual(['A section\'s "repeat" can\'t be overridden: only its style'])
  })
})
