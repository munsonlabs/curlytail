import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vite-plus/test'
import { defineComponent, h } from 'vue'
import { createKit, createLibraryLoader, Widget } from '@curlytail/core'
import type { Definition, LibraryLoader, Publication, TreeNode } from '@curlytail/core'
import { createPublication } from '@curlytail/core/editing'

const story = {
  id: 'story',
  fields: { title: { type: 'string' as const }, type: { type: 'string' as const }, author: { type: 'object' as const } },
  setup: ({ data }: { data: { value: unknown } }) => data.value,
}
const kit = createKit({ sources: [story] })

const widget = (id: string, root: TreeNode, type?: string): Definition => ({
  version: 2,
  id,
  root,
  ...(type && { match: [{ path: 'type', op: 'equals' as const, value: type }] }),
})
const title = (id: string): TreeNode => ({ id, type: 'Text', bind: { text: 'story.title' } })

const byline = widget('byline', title('name'), 'person')
const quote = widget('quote', title('words'), 'quote')
const card = widget(
  'card',
  {
    id: 'card',
    type: 'Stack',
    children: [title('title'), { id: 'author', type: 'Widget', props: { widget: 'byline' }, bind: { data: 'story.author' } }],
  },
  'story',
)
const anyCard = widget('any-card', { id: 'card', type: 'Stack', children: [title('title'), { id: 'inner', type: 'Widget', props: {} }] }, 'quote')

function serve(files: Publication['files']) {
  const asked: string[] = []
  const fetch = vi.fn(async (url: URL) => {
    const name = url.pathname.replace(/^\/lib\//, '')
    asked.push(name)
    const text = files[name]
    return { ok: text !== undefined, status: text === undefined ? 404 : 200, json: async () => JSON.parse(text!) }
  })
  return { fetch, asked }
}

// As an app draws: the loader's kit and its definitions, which grow as widgets load.
const drawWith = (library: LibraryLoader, data: unknown) =>
  mount(defineComponent({ setup: () => () => h(Widget, { kit: library.kit.value, definitions: library.definitions.value, data }) }))

describe('a widget drawn through the library loader', () => {
  it('is loaded the first time an item needs it, with nothing asked of the app', async () => {
    const { fetch, asked } = serve(createPublication(kit, [quote, byline]).files)
    const library = createLibraryLoader(kit, 'https://cdn.example.com/lib/index.json', { fetch })
    const drawn = drawWith(library, { type: 'quote', title: 'Hi' })
    await flushPromises()
    expect(drawn.get('[data-widget="quote"]').text()).toBe('Hi')
    expect(asked).toEqual(['index.json', expect.stringMatching(/^widgets\/quote\./)])
  })

  it('draws the widget its Widget block names, once that one is loaded', async () => {
    const { fetch, asked } = serve(createPublication(kit, [card, byline]).files)
    const library = createLibraryLoader(kit, 'https://cdn.example.com/lib/index.json', { fetch })
    await library.load('card')
    const drawn = drawWith(library, { type: 'story', title: 'Rain', author: { type: 'person', title: 'Ada' } })
    expect(drawn.find('[data-widget="byline"]').exists()).toBe(false)
    await flushPromises()
    expect(drawn.get('[data-widget="card"] [data-widget="byline"]').text()).toBe('Ada')
    expect(asked.filter((name) => name.includes('byline'))).toHaveLength(1)
  })

  it('draws the widget its Widget block’s data matches, loaded the same way, never the one around it', async () => {
    const { fetch } = serve(createPublication(kit, [anyCard, quote]).files)
    const library = createLibraryLoader(kit, 'https://cdn.example.com/lib/index.json', { fetch })
    const drawn = drawWith(library, { type: 'quote', title: 'Hi' })
    await flushPromises()
    expect(drawn.get('[data-widget="any-card"] [data-widget="quote"]').text()).toBe('Hi')
    expect(library.definitions.value.map((definition) => definition.id)).toEqual(['any-card', 'quote'])
  })
})
