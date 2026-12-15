import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { nextTick } from 'vue'
import App from '../src/App.vue'
import { sample, sampleStory } from '../src/sample'

type Answer = [status: number, body: unknown]

/** The server, answering `path` with `answers[path]`, or one ending in `*` it starts with, or not at all when it has none. */
function server(answers: Record<string, Answer>) {
  const asked: { path: string; method: string; body?: string }[] = []
  const answerFor = (path: string) =>
    answers[path] ?? Object.entries(answers).find(([key]) => key.endsWith('*') && path.startsWith(key.slice(0, -1)))?.[1]
  vi.stubGlobal('fetch', async (path: string, init: RequestInit = {}) => {
    asked.push({ path, method: init.method ?? 'GET', body: init.body as string | undefined })
    const answer = answerFor(path)
    if (!answer) throw new TypeError('Failed to fetch')
    const [status, body] = answer
    return new Response(JSON.stringify(body), { status })
  })
  return asked
}

const published = (asked: ReturnType<typeof server>) => asked.filter((request) => request.method === 'PUT')

afterEach(() => vi.unstubAllGlobals())

describe('the studio’s page', () => {
  it('says whether its server and storage answer', async () => {
    server({ '/api/health': [200, { ok: true, storage: true }] })
    const page = mount(App)
    await flushPromises()
    expect(page.get('.studio-status').text()).toBe('The studio’s server and its storage answer.')
  })

  it('says when its storage, or its server, doesn’t', async () => {
    server({ '/api/health': [200, { ok: true, storage: false }] })
    const withoutStorage = mount(App)
    await flushPromises()
    expect(withoutStorage.get('.studio-status').text()).toContain('its storage doesn’t')
    server({})
    const withoutServer = mount(App)
    await flushPromises()
    expect(withoutServer.get('.studio-status').text()).toContain('doesn’t answer')
  })

  it('publishes the library, a file per widget named by its hash and the index last, and says where the feed reads it', async () => {
    const asked = server({ '/api/health': [200, { ok: true, storage: true }], '/api/published/*': [201, {}] })
    const page = mount(App)
    await page.get('.studio-publish').trigger('click')
    await flushPromises()
    const paths = published(asked).map((request) => request.path)
    expect(paths).toEqual([
      expect.stringMatching(/^\/api\/published\/sample\/widgets\/quote\.[a-z0-9]+\.json$/),
      expect.stringMatching(/^\/api\/published\/sample\/widgets\/sample\.[a-z0-9]+\.json$/),
      '/api/published/sample/index.json',
    ])
    const index = JSON.parse(published(asked)[2].body!)
    expect(index.widgets.map((entry: { id: string; file: string }) => [entry.id, `/api/published/sample/${entry.file}`])).toEqual([
      ['quote', paths[0]],
      ['sample', paths[1]],
    ])
    expect(JSON.parse(published(asked)[1].body!)).toEqual(sample)
    expect(page.get('.studio-published').text()).toContain('the feed reads /published/sample/index.json')
  })

  it('says when publishing didn’t work, and writes no index', async () => {
    const asked = server({ '/api/health': [200, { ok: true, storage: true }], '/api/published/*': [503, {}] })
    const page = mount(App)
    await page.get('.studio-publish').trigger('click')
    await flushPromises()
    expect(page.get('.studio-published').text()).toBe('Not published: the server answered 503.')
    expect(published(asked)).toHaveLength(1)
  })
})

describe('the studio’s preview', () => {
  it('draws the sample widget with @curlytail/core, every node of it, its title read by the studio kit’s story source from the sample’s data', async () => {
    server({ '/api/health': [200, { ok: true, storage: true }] })
    const page = mount(App)
    await flushPromises()
    expect(page.find('.studio-preview [data-widget="sample"]').exists()).toBe(true)
    expect(page.findAll('.studio-preview [data-node-id]')).toHaveLength(9)
    expect(page.get('.studio-preview h3').text()).toBe('Hello from the studio')
  })
})

describe('the studio’s editing', () => {
  const title = (page: ReturnType<typeof mount>) => page.get('.studio-preview [data-node-id="title"]')

  it('picks the block clicked in the preview by its data-node-id, rather than running its action', async () => {
    server({ '/api/health': [200, { ok: true, storage: true }] })
    const page = mount(App)
    await page.get('.studio-preview [data-node-id="follow"]').trigger('click')
    expect(page.get('.props-panel-title').text()).toBe('Button · follow')
    expect(page.get('.studio-preview [data-node-id="follow"]').attributes('aria-pressed')).toBe('false')
  })

  it('redraws a picked Text as its prop is changed, and undoes and redoes the change', async () => {
    server({ '/api/health': [200, { ok: true, storage: true }] })
    const page = mount(App)
    await title(page).trigger('click')
    await page.get('[data-prop="variant"]').getComponent({ name: 'BaseSelect' }).setValue('caption')
    expect(title(page).classes()).toContain('is-caption')
    expect(JSON.parse(page.get<HTMLTextAreaElement>('.json-panel-text').element.value).root.children[2].props.variant).toBe('caption')
    await page.get('.studio-undo').trigger('click')
    expect(title(page).classes()).toContain('is-title')
    await page.get('.studio-redo').trigger('click')
    expect(title(page).classes()).toContain('is-caption')
  })

  it('opens the widget whose block is clicked, the quote when the data draws it', async () => {
    server({ '/api/health': [200, { ok: true, storage: true }] })
    const page = mount(App)
    await page.get('.studio-json-data').setValue(JSON.stringify({ type: 'quote', title: 'Trains are back', by: 'A made-up reader' }))
    await page.get('.studio-preview [data-node-id="quote"]').trigger('click')
    expect(page.get<HTMLSelectElement>('.studio-widgets').element.value).toBe('quote')
    expect(page.get('.props-panel-title').text()).toBe('Text · quote')
  })

  it('publishes a widget as it’s been edited', async () => {
    const asked = server({ '/api/health': [200, { ok: true, storage: true }], '/api/published/*': [201, {}] })
    const page = mount(App)
    await title(page).trigger('click')
    await page.get('[data-prop="variant"]').getComponent({ name: 'BaseSelect' }).setValue('caption')
    await page.get('.studio-publish').trigger('click')
    await flushPromises()
    const widget = published(asked).find((request) => request.path.includes('/widgets/sample.'))!
    expect(JSON.parse(widget.body!).root.children[2].props.variant).toBe('caption')
  })
})

describe('the studio’s JSON', () => {
  it('redraws the preview as its definition is edited', async () => {
    server({ '/api/health': [200, { ok: true, storage: true }] })
    const page = mount(App)
    const edited = { ...sample, variants: [], root: { id: 'only', type: 'Text', props: { text: 'Edited by hand' } } }
    await page.get('.json-panel-text').setValue(JSON.stringify(edited))
    expect(page.get('.studio-preview [data-widget]').text()).toBe('Edited by hand')
  })

  it('redraws a bound prop as the data its kit’s sources read is edited', async () => {
    server({ '/api/health': [200, { ok: true, storage: true }] })
    const page = mount(App)
    await page.get('.studio-json-data').setValue(JSON.stringify({ title: 'A new title' }))
    expect(page.get('.studio-preview h3').text()).toBe('A new title')
  })

  it('says what’s wrong with JSON that isn’t, and keeps drawing the last that was', async () => {
    server({ '/api/health': [200, { ok: true, storage: true }] })
    const page = mount(App)
    await page.get('.json-panel-text').setValue('{ "id": ')
    expect(page.get('.json-panel-error').text()).toContain('Not JSON')
    expect(page.get('.studio-preview h3').text()).toBe('Hello from the studio')
  })

  it('publishes the definition as it’s been edited', async () => {
    const asked = server({ '/api/health': [200, { ok: true, storage: true }], '/api/published/*': [201, {}] })
    const page = mount(App)
    const edited = { ...sample, id: 'edited' }
    await page.get('.json-panel-text').setValue(JSON.stringify(edited))
    await page.get('.studio-publish').trigger('click')
    await flushPromises()
    const widget = published(asked).find((request) => request.path.includes('/widgets/edited.'))!
    expect(JSON.parse(widget.body!)).toEqual(edited)
  })
})

describe('the studio’s problems', () => {
  const edit = async (page: ReturnType<typeof mount>, root: unknown) =>
    page.get('.json-panel-text').setValue(JSON.stringify({ ...sample, variants: [], root }))
  const listed = (page: ReturnType<typeof mount>) => page.findAll('.studio-problem').map((problem) => problem.text())

  it('says the sample has none', () => {
    server({ '/api/health': [200, { ok: true, storage: true }] })
    const page = mount(App)
    expect(page.get('.studio-problems-none').text()).toBe('No problems: it draws as written.')
  })

  it('lists an unknown block and an id used twice as errors at their nodes, and keeps drawing the last definition without errors', async () => {
    server({ '/api/health': [200, { ok: true, storage: true }] })
    const page = mount(App)
    await edit(page, {
      id: 'card',
      type: 'Stack',
      children: [
        { id: 'card', type: 'Text' },
        { id: 'odd', type: 'Hologram' },
      ],
    })
    expect(listed(page)).toEqual(['Error at “card”: Duplicate node id "card"', 'Error at “odd”: Unknown block "Hologram"'])
    expect(page.find('.studio-problems-kept').exists()).toBe(true)
    expect(page.get('.studio-preview h3').text()).toBe('Hello from the studio')
  })

  it('lists a warning, and draws what has only warnings', async () => {
    server({ '/api/health': [200, { ok: true, storage: true }] })
    const page = mount(App)
    await edit(page, { id: 'only', type: 'Text', props: { text: 'Still drawn', colour: 'red' } })
    expect(listed(page)).toEqual(['Warning at “only”: Text has no prop "colour"'])
    expect(page.get('.studio-preview [data-widget]').text()).toBe('Still drawn')
  })

  it('names the variant a problem is in', async () => {
    server({ '/api/health': [200, { ok: true, storage: true }] })
    const page = mount(App)
    const edited = { ...sample, variants: [{ id: 'narrow', overrides: { title: { bind: { text: 'story.headline' } } } }] }
    await page.get('.json-panel-text').setValue(JSON.stringify(edited))
    expect(listed(page)).toEqual(['Error at “title” in the “narrow” variant: "story.headline" isn\'t in scope'])
  })
})

describe('the studio’s conditions', () => {
  it('draws the Breaking label only while the data says the story is breaking', async () => {
    server({ '/api/health': [200, { ok: true, storage: true }] })
    const page = mount(App)
    const label = () => page.find('.studio-preview [data-node-id="breaking"]')
    expect(label().exists()).toBe(false)
    await page.get('.studio-json-data').setValue(JSON.stringify({ ...sampleStory, breaking: true }))
    expect(label().text()).toBe('Breaking')
  })

  it('draws the quote widget for a quote, says which widget drew the data, and the sample again for anything else', async () => {
    server({ '/api/health': [200, { ok: true, storage: true }] })
    const page = mount(App)
    const drawnBy = () => page.get('.studio-preview [data-widget]').attributes('data-widget')
    expect([drawnBy(), page.get('.studio-preview-picked').text()]).toEqual(['sample', 'Drawn by “sample”'])
    await page.get('.studio-json-data').setValue(JSON.stringify({ type: 'quote', title: 'Trains are back', by: 'A made-up reader' }))
    expect([drawnBy(), page.get('.studio-preview-picked').text()]).toEqual(['quote', 'Drawn by “quote”'])
    expect(page.get('.studio-preview [data-widget]').text()).toBe('Trains are backA made-up reader')
    await page.get('.studio-json-data').setValue(JSON.stringify(sampleStory))
    expect(drawnBy()).toBe('sample')
  })

  it('draws no widget, and says so, when the edited definition’s match doesn’t hold either', async () => {
    server({ '/api/health': [200, { ok: true, storage: true }] })
    const page = mount(App)
    const edited = { ...sample, match: [{ path: 'type', op: 'equals', value: 'video' }] }
    await page.get('.json-panel-text').setValue(JSON.stringify(edited))
    expect(page.find('.studio-preview [data-widget]').exists()).toBe(false)
    expect(page.get('.studio-preview-picked').text()).toBe('No widget’s match holds for this data')
  })
})

describe('the studio’s related stories', () => {
  const related = (page: ReturnType<typeof mount>) => page.findAll('.studio-preview [data-node-id="related-story"]').map((link) => link.text())

  it('draws a link for each related story in the data, and redraws them as the data is edited', async () => {
    server({ '/api/health': [200, { ok: true, storage: true }] })
    const page = mount(App)
    expect(related(page)).toEqual(['How a widget is drawn', 'What a kit gives a widget'])
    expect(page.get('.studio-preview [data-node-id="related-story"]').attributes('href')).toBe('/stories/drawn')
    await page.get('.studio-json-data').setValue(JSON.stringify({ ...sampleStory, related: [{ title: 'Only this one', href: '/stories/one' }] }))
    expect(related(page)).toEqual(['Only this one'])
    await page.get('.studio-json-data').setValue(JSON.stringify({ ...sampleStory, related: [] }))
    expect(page.find('.studio-preview [data-node-id="related"]').exists()).toBe(false)
  })

  it('draws the photo in the card’s media place and the Follow button in its footer', () => {
    server({ '/api/health': [200, { ok: true, storage: true }] })
    const page = mount(App)
    expect(page.find('.studio-preview .w-card-media [data-node-id="photo"]').exists()).toBe(true)
    expect(page.find('.studio-preview .w-card-footer [data-node-id="follow"]').exists()).toBe(true)
  })
})

/** A ResizeObserver that measures a widget as its preview frame is wide (260px narrow, else 640px), again on `resize()`. */
function measureByFrame() {
  const observers = new Set<{ measure(): void }>()
  vi.stubGlobal(
    'ResizeObserver',
    class {
      target?: Element
      constructor(private report: (entries: { contentRect: { width: number } }[]) => void) {}
      measure() {
        const narrow = this.target?.closest('.studio-preview-frame-narrow')
        this.report([{ contentRect: { width: narrow ? 260 : 640 } }])
      }
      observe(target: Element) {
        this.target = target
        observers.add(this)
        this.measure()
      }
      disconnect() {
        observers.delete(this)
      }
    },
  )
  return () => observers.forEach((observer) => observer.measure())
}

describe('the studio’s variants', () => {
  it('draws the sample’s narrow variant, without its photo and summary and with one related story, while the preview is narrow, and says so', async () => {
    server({ '/api/health': [200, { ok: true, storage: true }] })
    const resize = measureByFrame()
    const page = mount(App)
    await nextTick()
    const shown = (id: string) => page.find(`.studio-preview [data-node-id="${id}"]`).exists()
    expect([shown('photo'), shown('summary'), page.get('.studio-preview-picked').text()]).toEqual([true, true, 'Drawn by “sample”'])
    await page.get('.studio-preview-narrow').trigger('click')
    resize()
    await nextTick()
    expect([shown('photo'), shown('summary'), shown('title')]).toEqual([false, false, true])
    expect(page.findAll('.studio-preview [data-node-id="related-story"]')).toHaveLength(1)
    expect(page.get('.studio-preview [data-node-id="more"]').text()).toBe('Read it')
    expect(page.get('.studio-preview-picked').text()).toBe('Drawn by “sample”, as its “narrow” variant')
    await page.get('.studio-preview-width').trigger('click')
    resize()
    await nextTick()
    expect(shown('photo')).toBe(true)
  })
})

describe('the studio’s themes', () => {
  const root = (page: ReturnType<typeof mount>) => page.get('.studio-preview .w-root')
  const accent = (page: ReturnType<typeof mount>) => (root(page).element as HTMLElement).style.getPropertyValue('--w-accent')

  it('draws the preview light in the studio’s theme, its accent the studio’s own', () => {
    server({ '/api/health': [200, { ok: true, storage: true }] })
    const page = mount(App)
    expect([root(page).attributes('data-scheme'), root(page).attributes('data-theme'), accent(page)]).toEqual(['light', 'studio', '#0f766e'])
    expect(page.get('.studio-preview-light').attributes('aria-pressed')).toBe('true')
  })

  it('draws it dark in the studio theme’s partner while Dark is pressed, and light again after Light', async () => {
    server({ '/api/health': [200, { ok: true, storage: true }] })
    const page = mount(App)
    await page.get('.studio-preview-dark').trigger('click')
    expect([root(page).attributes('data-scheme'), root(page).attributes('data-theme'), accent(page)]).toEqual(['dark', 'studio-night', '#2dd4bf'])
    expect((root(page).element as HTMLElement).style.getPropertyValue('color-scheme')).toBe('dark')
    await page.get('.studio-preview-light').trigger('click')
    expect(root(page).attributes('data-theme')).toBe('studio')
  })
})
