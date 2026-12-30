import { nextTick, shallowReactive } from 'vue'
import { describe, expect, it, vi } from 'vite-plus/test'
import type { Definition } from '@curlytail/core'
import { createEditor } from '@curlytail/editor'
import { card, kit, quote, samples } from './fixtures'

const editor = () => createEditor({ kit, widgets: [card, quote] })
const ids = (widgets: readonly Definition[]) => widgets.map((widget) => widget.id)
const anything: Definition = { version: 2, id: 'anything', root: { id: 'any', type: 'Text' } }

describe('an editor’s state', () => {
  it('opens the first widget with nothing picked, or the one it’s asked to', () => {
    const state = editor()
    expect([state.selected, state.selectedNode]).toEqual([card, undefined])
    expect(createEditor({ kit, widgets: [card, quote], selectedId: 'quote' }).selected).toBe(quote)
  })

  it('opens the first widget when asked for one it hasn’t got, saying so', () => {
    const emit = vi.fn()
    const state = createEditor({ kit, widgets: [card, quote], selectedId: 'renamed-since' }, { emit })
    expect(state.selected).toBe(card)
    expect(emit).toHaveBeenCalledWith('update:selectedId', 'card')
  })

  it('picks a node of the open widget, and opens another with nothing picked and nothing to undo', () => {
    const state = editor()
    state.selectNode('title')
    expect(state.selectedNode?.id).toBe('title')
    state.apply({ ...card, name: 'Card' })
    state.select('quote')
    expect([state.selected, state.node, state.canUndo]).toEqual([quote, undefined, false])
  })

  it('applies an edit to a copy, never to the widgets it was given, the widgets a new list each time', () => {
    const state = editor()
    const given = state.widgets
    state.apply((draft) => (draft.root.children![1]!.props = { text: 'Changed' }))
    expect(state.selected?.root.children![1]!.props).toEqual({ text: 'Changed' })
    expect(card.root.children![1]!.props).toEqual({ text: 'Words' })
    expect(state.widgets).not.toBe(given)
    expect(state.widgets[1]).toBe(quote)
  })

  it('draws an edit it isn’t to tell the app of, with nothing to undo and nothing saved', () => {
    const emit = vi.fn()
    const state = createEditor({ kit, widgets: [card, quote], selectedId: 'card' }, { emit })
    state.apply({ ...card, name: 'Only drawn' }, { tell: false })
    expect([state.selected?.name, state.canUndo, emit.mock.calls]).toEqual(['Only drawn', false, []])
  })

  it('applies the next widget whole, following its id when it has a new one', () => {
    const state = editor()
    state.apply({ ...card, id: 'renamed' })
    expect([state.selectedId, ids(state.widgets)]).toEqual(['renamed', ['renamed', 'quote']])
  })

  it('undoes each applied version in turn, redoes them, and forgets what was undone on a new edit', () => {
    const state = editor()
    state.apply({ ...card, name: 'One' })
    state.apply({ ...card, name: 'Two' })
    state.undo()
    expect(state.selected?.name).toBe('One')
    state.undo()
    expect([state.selected, state.canUndo, state.canRedo]).toEqual([card, false, true])
    state.redo()
    expect(state.selected?.name).toBe('One')
    state.apply({ ...card, name: 'Three' })
    expect(state.canRedo).toBe(false)
  })

  it('undoes a change to the open widget and others it rewrote as one step, and redoes it', () => {
    const emit = vi.fn()
    const state = createEditor({ kit, widgets: [card, quote] }, { emit })
    state.apply({ ...card, name: 'With the block' }, { alongside: [{ ...quote, name: 'Without it' }] })
    expect(emit).toHaveBeenLastCalledWith('update:widgets', [
      { ...card, name: 'With the block' },
      { ...quote, name: 'Without it' },
    ])
    emit.mockClear()
    state.undo()
    expect(state.widgets).toEqual([card, quote])
    expect(emit.mock.calls.filter(([name]) => name === 'update:widgets')).toEqual([['update:widgets', [card, quote]]])
    state.redo()
    expect(state.widgets.map((widget) => widget.name)).toEqual(['With the block', 'Without it'])
    expect(() => state.apply(card, { alongside: [card] })).toThrow('[curlytail]')
  })

  it('tells the app each list of widgets, and samples a part adds', () => {
    const emit = vi.fn()
    const state = createEditor({ kit, widgets: [card, quote] }, { emit })
    state.apply({ ...card, name: 'Card' })
    expect(emit).toHaveBeenLastCalledWith('update:widgets', [{ ...card, name: 'Card' }, quote])
    state.setSamples([{ type: 'quote' }])
    expect(emit).toHaveBeenLastCalledWith('update:samples', [{ type: 'quote' }])
  })

  it('throws a sentence for an edit with no widget open', () => {
    expect(() => createEditor({ kit }).apply(card)).toThrow('[curlytail]')
  })
})

describe('an editor’s widgets, changed by the app', () => {
  it('takes the app’s widgets as they are, the open one too, with no undo step', async () => {
    const props = shallowReactive({ kit, widgets: [card, quote] as readonly Definition[] })
    const state = createEditor(props)
    state.apply({ ...card, name: 'Mine' })
    props.widgets = [{ ...card, name: 'Saved elsewhere' }, quote]
    await nextTick()
    expect([state.selected?.name, state.canUndo]).toEqual(['Saved elsewhere', false])
  })

  it('keeps undo when what the app passes back is the open widget as it is', async () => {
    const props = shallowReactive({ kit, widgets: [card, quote] as readonly Definition[] })
    const state = createEditor(props)
    state.apply({ ...card, name: 'Mine' })
    props.widgets = state.widgets.map((widget) => ({ ...widget }))
    await nextTick()
    expect(state.canUndo).toBe(true)
  })

  it('opens the first widget when the open one is gone', async () => {
    const props = shallowReactive({ kit, widgets: [card, quote] as readonly Definition[], selectedId: 'quote' })
    const state = createEditor(props)
    props.widgets = [card]
    await nextTick()
    expect(state.selectedId).toBe('card')
  })
})

describe('an editor’s list of widgets', () => {
  it('moves the open widget in the order they’re tried, stopping at either end', () => {
    const state = editor()
    state.moveWidget(1)
    expect(ids(state.widgets)).toEqual(['quote', 'card'])
    state.moveWidget(1)
    expect(ids(state.widgets)).toEqual(['quote', 'card'])
  })

  it('deletes the open widget and opens its neighbour: the next, else the one before', () => {
    const state = createEditor({ kit, widgets: [card, anything, quote], selectedId: 'anything' })
    state.removeWidget()
    expect([ids(state.widgets), state.selectedId]).toEqual([['card', 'quote'], 'quote'])
    state.removeWidget()
    expect([ids(state.widgets), state.selectedId]).toEqual([['card'], 'card'])
    state.removeWidget()
    expect([ids(state.widgets), state.selectedId]).toEqual([[], undefined])
  })
})

describe('an editor’s guards', () => {
  it('asks each before an edit, making none it refuses, till it stops guarding', () => {
    const state = editor()
    const asked: string[] = []
    const stop = state.guardEdits((edit) => (asked.push(edit), edit === 'open'))
    state.apply({ ...card, name: 'Refused' })
    state.setWidgets([card])
    state.undo()
    state.select('quote')
    expect([state.selected, ids(state.widgets)]).toEqual([quote, ['card', 'quote']])
    expect(asked).toEqual(['change', 'change', 'change', 'open'])
    stop()
    state.apply({ ...quote, name: 'Made' })
    expect(state.selected?.name).toBe('Made')
  })
})

describe('an editor’s issues', () => {
  it('says what’s wrong with the open widget as it changes', () => {
    const state = editor()
    expect(state.issues).toEqual([])
    state.apply((draft) => (draft.root.children![0]!.type = 'Hologram'))
    expect(state.issues).toEqual([{ nodeId: 'title', message: 'Unknown block "Hologram"' }])
  })

  it('knows the library’s own components as blocks', () => {
    const byline: Definition = { version: 2, kind: 'component', id: 'byline', root: { id: 'name', type: 'Text', props: { text: 'By us' } } }
    const credit: Definition = { version: 2, id: 'credit', root: { id: 'credit', type: 'byline' } }
    const state = createEditor({ kit, widgets: [credit, byline], selectedId: 'credit' })
    expect(state.issues).toEqual([])
  })

  it('warns that a widget behind one taking all the same data is never picked', () => {
    const state = createEditor({ kit, widgets: [anything, card], selectedId: 'card' })
    expect(state.shadowed.get('card')?.id).toBe('anything')
    expect(state.issues).toEqual([expect.objectContaining({ severity: 'warning', message: expect.stringContaining('Never picked: “anything”') })])
  })

  it('warns of no webview part as never picked, nor of a widget behind one, as a page draws its parts by name', () => {
    const header: Definition = { ...anything, id: 'header' }
    const body: Definition = { ...anything, id: 'body' }
    const state = createEditor({ kit, widgets: [header, body, card], selectedId: 'body', kept: { header: 'header', body: 'body' } })
    expect(state.issues).toEqual([])
    expect([state.shadowed.get('body'), state.shadowed.get('card')]).toEqual([undefined, undefined])
  })
})

describe('an editor’s JSON', () => {
  it('applies JSON typed as it parses, with undo, and follows the widget as it changes', async () => {
    const state = editor()
    expect(JSON.parse(state.text)).toEqual(card)
    state.edit(JSON.stringify({ ...card, name: 'Typed' }))
    expect([state.selected?.name, state.parseError, state.canUndo]).toEqual(['Typed', '', true])
    await nextTick()
    state.undo()
    await nextTick()
    expect(JSON.parse(state.text)).toEqual(card)
  })

  it('says why JSON isn’t applied, and keeps the widget as it was', () => {
    const state = editor()
    state.edit('{ "id": "card"')
    expect(state.parseError).not.toBe('')
    state.edit(JSON.stringify({ id: 'card' }))
    expect(state.parseError).toBe('A widget needs a root')
    state.edit(JSON.stringify({ ...card, id: 'quote' }))
    expect(state.parseError).toBe('Another widget is “quote”')
    expect(state.selected).toBe(card)
  })

  it('keeps a webview part’s id, as its page asks for it by that id, while the rest of it changes', () => {
    const state = createEditor({ kit, widgets: [card], selectedId: 'card', kept: { card: 'body' } })
    state.edit(JSON.stringify({ ...card, id: 'story-body' }))
    expect(state.parseError).toBe('It’s the page’s body: the page asks for “card”, so its id stays')
    expect(state.selected).toBe(card)
    state.edit(JSON.stringify({ ...card, name: 'Body' }))
    expect([state.selected?.id, state.selected?.name, state.parseError]).toEqual(['card', 'Body', ''])
  })
})

describe('an editor’s variant', () => {
  it('pins a variant the open widget has, and none for the rules, the base or one it hasn’t', () => {
    const state = createEditor({ kit, widgets: [{ ...card, variants: [{ id: 'wide', overrides: {} }] }] })
    expect(state.pinned).toBeUndefined()
    state.variant = 'wide'
    expect(state.pinned).toBe('wide')
    state.variant = 'missing'
    expect(state.pinned).toBeUndefined()
    state.variant = 'wide'
    state.select('card')
    expect(state.variant).toBe('auto')
  })
})

describe('an editor’s mode', () => {
  const panels = [
    { id: 'props', label: 'Props' },
    { id: 'json', label: 'JSON', full: true },
  ]
  const shownIds = (state: ReturnType<typeof createEditor>) => state.docks.panelList.value.map((panel) => panel.id)

  it('is Full until Simple is picked, which is remembered in this browser', () => {
    const state = createEditor({ kit, widgets: [card] })
    expect([state.mode, state.simple]).toEqual(['full', false])
    state.mode = 'simple'
    expect(createEditor({ kit, widgets: [card] }).simple).toBe(true)
  })

  it('opens in the mode the page picks, leaving the one remembered in this browser as it was', () => {
    const picked = createEditor({ kit, widgets: [card], mode: 'simple' })
    expect(picked.simple).toBe(true)
    picked.mode = 'full'
    expect(createEditor({ kit, widgets: [card], mode: 'simple' }).simple).toBe(true)
    expect(createEditor({ kit, widgets: [card] }).simple).toBe(false)
  })

  it('leaves out Full’s panels while Simple, and edits the base again', async () => {
    const state = createEditor({ kit, widgets: [{ ...card, variants: [{ id: 'wide', overrides: {} }] }] }, { panels })
    state.variant = 'wide'
    expect(shownIds(state)).toEqual(['props', 'json'])
    state.mode = 'simple'
    await nextTick()
    expect([shownIds(state), state.pinned]).toEqual([['props'], undefined])
  })
})

describe('following the drawn variant', () => {
  it('sends edits to the variant the focused frame draws, and to the base while it draws none', () => {
    const state = createEditor({ kit, widgets: [{ ...card, variants: [{ id: 'wide', overrides: {} }] }], samples })
    state.variant = 'follow'
    const focused = state.frames.find((frame) => frame.focused)!.key
    state.drawnWith[focused] = 'wide'
    expect([state.following, state.drawnIds, state.pinned]).toEqual([true, ['wide'], 'wide'])
    state.drawnWith[focused] = 'base'
    expect([state.drawnIds, state.pinned]).toEqual([[], undefined])
  })
})

describe('a tried fetch', () => {
  const photos: Definition = {
    version: 2,
    id: 'photos',
    fetch: { gallery: { url: 'https://example.com/photos.json' } },
    root: { id: 'list', type: 'Repeat', bind: { items: 'fetch.gallery.data.items' }, children: [{ id: 'caption', type: 'Text' }] },
  }
  const answered = [
    { label: 'fetch.gallery.data.items', value: 'a list of 2', type: 'list' as const },
    { label: 'fetch.gallery.data.items.0.title', value: 'Harbour', type: 'string' as const },
  ]
  const paths = (state: ReturnType<typeof createEditor>, nodeId: string) => state.valuesAt(kit, photos, nodeId).map((value) => value.path)

  it('offers what it answered to bind, and a repeat’s item’s fields as the first item had them, for a fetch the widget still has', () => {
    const state = createEditor({ kit, widgets: [photos] })
    expect(paths(state, 'caption')).not.toContain('item.title')
    state.setTried('photos', 'gallery', answered)
    state.setTried('photos', 'gone', [{ label: 'fetch.gone.data.title', value: 'Old', type: 'string' }])
    expect(paths(state, 'caption')).toEqual(expect.arrayContaining(['item.title', 'fetch.gallery.data.items', 'fetch.gallery.data.items.0.title']))
    expect(paths(state, 'list')).not.toContain('item.title')
    expect(paths(state, 'caption')).not.toContain('fetch.gone.data.title')
    expect(state.valuesAt(kit, photos, 'caption').find((value) => value.path === 'item.title')).toMatchObject({
      type: 'string',
      description: 'e.g. Harbour',
    })
  })
})
