// @vitest-environment node
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vite-plus/test'
import type { BlockSpec, Definition } from '@curlytail/core'
import { type AgentTool, type BuildStudio, kitTools, studioTools } from '@curlytail/ai/node'
import { kit, ofType } from '../fixtures'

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
    const notJson = join(folder, '.bashrc')
    writeFileSync(notJson, JSON.stringify(seat))
    expect(await edit.run({ path: notJson, edits })).toEqual({
      text: `${notJson} isn't a widget's file: only a .json file is written.`,
      isError: true,
    })
    const path = join(folder, 'seat.json')
    writeFileSync(path, '{}')
    expect(await edit.run({ path, widget: seat, edits })).toMatchObject({ isError: true, text: expect.stringContaining('not both') })
    expect(readFileSync(path, 'utf8')).toBe('{}')
  })
})

describe('a studio’s tools for an agent', () => {
  const kept: Record<string, unknown> = {}
  const studio = {
    libraries: async () => [{ id: 'sport' }],
    drafts: async () => [badge],
    saveDrafts: async (library: string, widgets: unknown[]) => (kept[library] = widgets),
    publish: async (library: string, note: string) =>
      library === 'sport' ? ((kept.published = note), { number: 4 }) : { problem: 'its webview misses a part' },
    makeLive: async (_library: string, release: number) => (kept.live = release),
    extensionBlocks,
  } as unknown as BuildStudio
  const tools = studioTools({ kit, studio, live: true })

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
    expect(studioTools({ kit, studio }).map((tool) => tool.name)).toEqual(['list_libraries', 'list_drafts', 'save_draft', 'publish'])
  })
})
