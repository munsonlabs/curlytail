// @vitest-environment node
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vite-plus/test'
import type { BlockSpec, Definition } from '@curlytail/core'
import { type AgentTool, type ToolsStudio, type WidgetDrawing, kitTools, studioTools } from '@curlytail/ai/node'
import { keptFileName } from '@curlytail/sdk/api'
import { kit, ofType, reelKit } from '../fixtures'

const seat: Definition = {
  version: 2,
  id: 'seat',
  name: 'Seat',
  match: ofType('seat'),
  root: { id: 'card', type: 'Card', children: [{ id: 'name', type: 'Text', bind: { text: 'seat.name' } }] },
}
// A component, and a widget drawing it.
const badge: Definition = { version: 2, id: 'badge', name: 'Badge', kind: 'component', root: { id: 'label', type: 'Text', props: { text: 'Gain' } } }
const badged: Definition = { ...seat, id: 'badged', root: { id: 'card', type: 'Card', children: [{ id: 'b', type: 'badge' }] } }
// A widget reading what only a webview's page has.
const reel: Definition = { ...seat, id: 'reel', root: { id: 'caption', type: 'Text', bind: { text: 'reel.caption' } } }
// A block a library's extension adds, and a widget drawing it.
const sparkline: BlockSpec = { type: 'Sparkline', label: 'Sparkline', props: {} }
const sparked: Definition = { ...seat, id: 'sparked', root: { id: 'card', type: 'Card', children: [{ id: 's', type: 'Sparkline' }] } }
const extensionBlocks = async (library: string): Promise<Record<string, BlockSpec>> => (library === 'sport' ? { Sparkline: sparkline } : {})

const named = (tools: AgentTool[], name: string) => tools.find((tool) => tool.name === name)!

// A widget's file on this machine, as `curlytail-ai` gives the tools one.
const files = { read: async (path: string) => readFileSync(path, 'utf8'), write: async (path: string, text: string) => writeFileSync(path, text) }

describe('a kit’s tools for an agent', () => {
  const tools = kitTools({ kit, samples: [{ id: 'a', type: 'seat' }], componentsOf: async () => [badge], extensionBlocks, files })

  it('offer no file where they’re given none, as on a studio’s API', async () => {
    const edit = named(kitTools({ kit }), 'edit_widget')
    expect(edit.inputSchema.properties).not.toHaveProperty('path')
    expect(await edit.run({ path: '/etc/hosts.json', edits: [] })).toEqual({ text: 'Give the widget.', isError: true })
  })

  it('describe the kit and list its samples', async () => {
    expect(JSON.parse((await named(tools, 'describe_kit').run({})) as string)).toMatchObject({ id: 'votes' })
    expect(JSON.parse((await named(tools, 'list_samples').run({})) as string)).toEqual([{ id: 'a', type: 'seat' }])
  })

  it('validate a widget against the kit, and the library’s components it uses', async () => {
    const validate = named(tools, 'validate_widget')
    expect(await validate.run({ widget: seat })).toEqual({ text: 'ok', isError: false })
    expect(await validate.run({ widget: badged })).toMatchObject({ isError: true, text: expect.stringContaining('badge') })
    expect(await validate.run({ widget: badged, components: [badge] })).toEqual({ text: 'ok', isError: false })
    expect(await validate.run({ widget: badged, library: 'sport' })).toEqual({ text: 'ok', isError: false })
  })

  it('check a widget with the blocks the library’s extensions add, when it’s named', async () => {
    expect(await named(tools, 'validate_widget').run({ widget: sparked, library: 'sport' })).toEqual({ text: 'ok', isError: false })
    expect(await named(tools, 'validate_widget').run({ widget: sparked })).toMatchObject({
      isError: true,
      text: expect.stringContaining('Sparkline'),
    })
    const edits = [{ op: 'set', path: 'name', value: 'Sparked' }]
    expect(await named(tools, 'edit_widget').run({ widget: sparked, library: 'sport', edits })).toEqual(expect.stringContaining('"Sparked"'))
  })

  it('check and describe a webview’s library with the webview’s own kit, and any other with the app’s', async () => {
    const withReels = kitTools({ kit, webviews: [{ id: 'reels', kit: reelKit }] })
    const validate = named(withReels, 'validate_widget')
    expect(await validate.run({ widget: reel, library: 'sport.reels' })).toEqual({ text: 'ok', isError: false })
    expect(await validate.run({ widget: reel, library: 'sport' })).toMatchObject({ isError: true, text: expect.stringContaining('reel.caption') })
    const describe = named(withReels, 'describe_kit')
    expect(await describe.run({ library: 'sport.reels' })).toEqual(expect.stringContaining('"reel"'))
    expect(await describe.run({})).not.toEqual(expect.stringContaining('"reel"'))
  })

  it('list a webview’s library’s samples as the webview’s own, and any other’s as the app’s', async () => {
    const withReels = kitTools({
      kit,
      samples: [{ id: 'a', type: 'seat' }],
      webviews: [{ id: 'reels', kit: reelKit, samples: [{ id: 'r', caption: 'Quay' }] }],
    })
    const list = named(withReels, 'list_samples')
    expect(JSON.parse((await list.run({ library: 'sport.reels' })) as string)).toEqual([{ id: 'r', caption: 'Quay' }])
    expect(JSON.parse((await list.run({ library: 'sport' })) as string)).toEqual([{ id: 'a', type: 'seat' }])
  })

  it('apply edits all or none, writing a widget’s file back only when it’s still valid', async () => {
    const path = join(mkdtempSync(join(tmpdir(), 'curlytail-agent-')), 'seat.json')
    writeFileSync(path, JSON.stringify(seat))
    const edit = named(tools, 'edit_widget')
    expect(await edit.run({ path, edits: [{ op: 'set', node: 'name', path: 'props.lines', value: 2 }] })).toBe(`${path}: written`)
    expect(JSON.parse(readFileSync(path, 'utf8')).root.children[0].props).toEqual({ lines: 2 })
    expect(await edit.run({ path, edits: [{ op: 'set', node: 'nope', path: 'props.lines', value: 2 }] })).toMatchObject({ isError: true })
  })

  it('write back only a .json file, and only the widget read from it', async () => {
    const folder = mkdtempSync(join(tmpdir(), 'curlytail-agent-'))
    const edit = named(tools, 'edit_widget')
    const edits = [{ op: 'set', node: 'name', path: 'props.lines', value: 2 }]
    const notJsonError = join(folder, '.bashrc')
    writeFileSync(notJsonError, JSON.stringify(seat))
    expect(await edit.run({ path: notJsonError, edits })).toEqual({
      text: `${notJsonError} isn't a widget's file: only a .json file is written.`,
      isError: true,
    })
    const path = join(folder, 'seat.json')
    writeFileSync(path, '{}')
    expect(await edit.run({ path, widget: seat, edits })).toMatchObject({ isError: true, text: expect.stringContaining('not both') })
    expect(readFileSync(path, 'utf8')).toBe('{}')
  })
})

// A public address's bytes, as the reader answers: only https://example.com/'s are there.
const publicBytes = async (href: string) => {
  if (!href.startsWith('https://example.com/')) throw new Error(`${href} answered 404`)
  return { url: new URL(href), bytes: new Uint8Array([0x89, 0x50, 0x4e, 0x47]) }
}

describe('a studio’s tools for an agent', () => {
  const kept: Record<string, unknown> = {}
  const studio = {
    libraries: async () => [{ id: 'sport' }],
    drafts: async () => [badge],
    saveDrafts: async (library: string, widgets: unknown[]) => (kept[library] = widgets),
    theme: async () => ({ '--w-text': '#111111' }),
    saveTheme: async (_library: string, vars: unknown) => (kept.theme = vars),
    layouts: async () => null,
    saveLayouts: async (_library: string, layouts: unknown) => (kept.layouts = layouts),
    addImage: async (_library: string, { name, data }: { name: string; data: string }) => {
      const file = keptFileName(name, Buffer.from(data, 'base64'), 'image')
      return [{ file, name, size: 4, url: `https://studio.example.com/published/sport/images/${file}` }]
    },
    publish: async (library: string, note: string) =>
      library === 'sport' ? ((kept.published = note), { number: 4 }) : { problem: 'its webview misses a part' },
    makeLive: async (_library: string, release: number) => (kept.live = release),
    extensionBlocks,
  } as unknown as ToolsStudio
  const tools = studioTools({ kit, studio, live: true, publicBytes })

  it('save a widget to the drafts when it’s valid with the library’s components, and nothing when it isn’t', async () => {
    expect(await named(tools, 'save_draft').run({ library: 'sport', widget: badged })).toBe("Saved badged to sport's drafts.")
    expect(kept.sport).toEqual([badge, badged])
    const refused = await named(tools, 'save_draft').run({ library: 'news', widget: { ...seat, root: { id: 'x', type: 'Nope' } } })
    expect(refused).toMatchObject({ isError: true, text: expect.stringMatching(/^Not saved: it isn't valid/) })
    expect(kept.news).toBeUndefined()
  })

  it('save a widget using a block the library’s extensions add', async () => {
    expect(await named(tools, 'save_draft').run({ library: 'sport', widget: sparked })).toBe("Saved sparked to sport's drafts.")
  })

  it('save and picture a webview’s part with the webview’s own kit', async () => {
    const drawn: WidgetDrawing[] = []
    const draw = async (drawing: WidgetDrawing) => (drawn.push(drawing), { mediaType: 'image/png', data: 'iVBORw==' })
    const reels = [{ id: 'reels', kit: reelKit, samples: [{ type: 'seat', caption: 'Quay' }] }]
    const withReels = studioTools({ kit, webviews: reels, studio, publicBytes, draw, samples: [{ type: 'seat' }] })
    expect(await named(withReels, 'save_draft').run({ library: 'sport.reels', widget: reel })).toBe("Saved reel to sport.reels's drafts.")
    expect(await named(withReels, 'save_draft').run({ library: 'sport', widget: reel })).toMatchObject({ isError: true })
    await named(withReels, 'preview_widget').run({ library: 'sport.reels', widget: reel })
    expect(drawn[0]!.kit.sources.reel).toBeDefined()
    expect(drawn[0]!.sample).toEqual({ type: 'seat', caption: 'Quay' })
  })

  it('publish as the studio does, to Preview, saying why when nothing went, and make a release live', async () => {
    expect(await named(tools, 'publish').run({ library: 'sport', note: 'Badges' })).toBe('Published release 4 of sport, on Preview.')
    expect(await named(tools, 'publish').run({ library: 'news' })).toEqual({
      text: 'Nothing was published: its webview misses a part',
      isError: true,
    })
    expect(await named(tools, 'make_live').run({ library: 'sport', release: 4 })).toBe("sport's release 4 is live.")
    expect([kept.published, kept.live]).toEqual(['Badges', 4])
  })

  it('leave make_live out unless it’s allowed, as what’s live is what readers see', () => {
    expect(studioTools({ kit, studio, publicBytes }).map((tool) => tool.name)).toEqual([
      'list_libraries',
      'list_drafts',
      'read_theme',
      'list_layouts',
      'add_image',
      'save_draft',
      'save_theme',
      'save_layout',
      'publish',
    ])
  })

  it('set a design’s variables as the kit’s tokens over the library’s look, null putting one back to the kit’s', async () => {
    const saved = await named(tools, 'save_theme').run({ library: 'sport', vars: { accent: '#0f766e', '--w-text': null, 'thumb-width': '120px' } })
    expect(saved).toBe("Saved 3 tokens to sport's look.")
    expect(kept.theme).toEqual({ '--w-accent': '#0f766e', '--w-thumb-width': '120px' })
  })

  it('refuse a look with a name the kit hasn’t got or a value that loads something, saving none of it', async () => {
    kept.theme = undefined
    const refused = await named(tools, 'save_theme').run({ library: 'sport', vars: { '--w-glow': '#fff', accent: 'url(https://example.com/a.png)' } })
    expect(refused).toEqual({
      text: "Not saved:\n--w-glow isn't one of the kit's tokens\n--w-accent: \"url(https://example.com/a.png)\" isn't a value a token takes, a CSS value that loads nothing",
      isError: true,
    })
    expect(kept.theme).toBeUndefined()
  })

  it('save a layout beside the library’s others when it’s valid with its widgets, and refuse one that isn’t', async () => {
    const front = { version: 1, id: 'front', kind: 'layout', name: 'Front', columns: 12, sections: [{ slots: [{ id: 'lead', widget: 'badge' }] }] }
    expect(await named(tools, 'save_layout').run({ library: 'sport', layout: front })).toBe('Saved layout front to sport.')
    expect(kept.layouts).toEqual([front])
    const refused = await named(tools, 'save_layout').run({
      library: 'sport',
      layout: { ...front, sections: [{ slots: [{ id: 'lead', widget: 'nope' }] }] },
    })
    expect(refused).toMatchObject({ isError: true, text: expect.stringMatching(/^Not saved: it isn't valid\nSlot "lead": .*nope/) })
    expect(await named(tools, 'save_layout').run({ library: 'sport', layout: { ...front, id: undefined } })).toEqual({
      text: 'Not saved: a layout needs an id, a short name such as "home".',
      isError: true,
    })
  })

  it('keep an image given as bytes or by its public address, and refuse one of no kind kept, or at no public https address', async () => {
    const add = named(tools, 'add_image')
    expect(await add.run({ library: 'sport', name: 'crest', type: 'image/png', data: 'iVBORw==' })).toMatch(
      /^Kept crest.png in sport's images. A widget draws it from https:\/\/studio.example.com\/published\/sport\/images\/crest\.\w{7}\.png$/,
    )
    expect(await add.run({ library: 'sport', url: 'https://example.com/badges/crest.png' })).toMatch(/^Kept crest.png in sport's images/)
    expect(await add.run({ library: 'sport', name: 'crest.bmp', data: 'iVBORw==' })).toMatchObject({
      isError: true,
      text: expect.stringContaining('crest.bmp'),
    })
    expect(await add.run({ library: 'sport', name: 'crest.png', data: 'not base64!' })).toMatchObject({
      isError: true,
      text: expect.stringContaining('base64'),
    })
    expect(await add.run({ library: 'sport', url: 'https://example.org/crest.png' })).toEqual({
      text: "Not kept: https://example.org/crest.png couldn't be read: https://example.org/crest.png answered 404",
      isError: true,
    })
  })

  it('picture a widget, where there’s something to draw it with, with the library’s look and the first sample its match takes', async () => {
    const drawn: WidgetDrawing[] = []
    const draw = async (drawing: WidgetDrawing) => (drawn.push(drawing), { mediaType: 'image/png', data: 'iVBORw==' })
    const samples = [{ type: 'rally' }, { type: 'seat', name: 'Leeds' }]
    const preview = named(studioTools({ kit, studio, publicBytes, draw, samples }), 'preview_widget')
    expect(await preview.run({ library: 'sport', widget: seat, width: 360 })).toEqual({
      text: 'seat, drawn 360px wide.',
      images: [{ data: 'iVBORw==', mimeType: 'image/png' }],
    })
    expect(drawn).toEqual([
      {
        kit: expect.objectContaining({ id: 'votes' }),
        widget: seat,
        components: [badge],
        vars: { '--w-text': '#111111' },
        sample: samples[1],
        width: 360,
      },
    ])
    expect(await preview.run({ library: 'sport', widget: { ...seat, match: ofType('vote') } })).toMatchObject({
      isError: true,
      text: expect.stringContaining('give a sample'),
    })
  })
})
