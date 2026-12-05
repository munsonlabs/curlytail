import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import { DockDropZones, DockSide, useDocks, type DockDropZone, type DockGroupView, type DockPanel } from '@/features/docks'

enableAutoUnmount(afterEach)
beforeEach(() => localStorage.clear())

const PANELS: DockPanel[] = [
  { id: 'layers', label: 'Layers', side: 'start', fit: true },
  { id: 'insert', label: 'Insert', side: 'start' },
  { id: 'theme', label: 'Theme', side: 'end', width: '20rem' },
  { id: 'json', label: 'JSON', side: 'end', open: true },
  { id: 'inspector', label: 'Inspector', float: true },
]

describe('useDocks', () => {
  it('opens a panel as its group’s tab, and closes it', () => {
    const docks = useDocks({ panels: PANELS, storageKey: 'test' })
    expect(docks.openOn('end')!.id).toBe('json')
    docks.movePanel('theme', { side: 'end', group: 1, tab: true })
    expect(docks.groupsOn('end').map((g) => [g.ids, g.active?.id])).toEqual([[['json', 'theme'], 'theme']])
    docks.togglePanel('theme')
    expect(docks.openOn('end')).toBeUndefined()
  })

  it('remembers where panels are, and puts them back', () => {
    const first = useDocks({ panels: PANELS, storageKey: 'test' })
    first.movePanel('json', { side: 'start', at: 0 })
    const again = useDocks({ panels: PANELS, storageKey: 'test' })
    expect(again.docks.value.start).toEqual([['json'], ['layers'], ['insert']])
    again.resetDocks()
    expect(again.docks.value.start).toEqual([['layers'], ['insert']])
  })

  it('keeps one side open, the one just opened, when both would leave the canvas less than canvasMin', () => {
    expect(window.innerWidth).toBe(1024)
    const docks = useDocks({ panels: PANELS, storageKey: 'test', canvasMin: 600 })
    // The JSON, 22rem, leaves 672px of 1024.
    expect([docks.overlaid.value, docks.inset.value]).toEqual([false, { start: '0rem', end: '22rem' }])
    // Layers too, 17rem more, would leave 400: the JSON closes.
    docks.showPanel('layers')
    expect([docks.panels.json, docks.overlaid.value, docks.inset.value]).toEqual([false, false, { start: '17rem', end: '0rem' }])
  })

  it('closes one side as it starts, the end, when both are open with too little room between them', () => {
    const panels: DockPanel[] = [
      { id: 'layers', side: 'start', width: '17rem', open: true },
      { id: 'json', side: 'end', width: '22rem', open: true },
    ]
    // Both would take 624px of 1024, leaving 400.
    const docks = useDocks({ panels, storageKey: 'test-crowded', canvasMin: 600 })
    expect([docks.panels.layers, docks.panels.json, docks.overlaid.value]).toEqual([true, false, false])
  })

  it('floats a side over the canvas, taking nothing, when it alone leaves less than canvasMin', () => {
    const docks = useDocks({ panels: PANELS, storageKey: 'test', canvasMin: 800 })
    expect([docks.overlaid.value, docks.inset.value]).toEqual([true, { start: '0rem', end: '0rem' }])
  })

  it('is never wider than 45% of the window, whatever its panels ask', () => {
    const docks = useDocks({ panels: [{ id: 'wide', side: 'start', width: '60rem', open: true }], storageKey: 'test' })
    // 45% of 1024px is 460.8px: 28.8rem.
    expect(docks.sideWidth('start')).toBe('28.8rem')
  })

  it('remembers which are open', async () => {
    const first = useDocks({ panels: PANELS, storageKey: 'test' })
    first.showPanel('layers')
    first.togglePanel('json')
    await nextTick()
    const again = useDocks({ panels: PANELS, storageKey: 'test' })
    expect([again.panels.layers, again.panels.json]).toEqual([true, false])
  })

  it('takes a side’s width from its widest open panel, until it’s resized', () => {
    const docks = useDocks({ panels: PANELS, storageKey: 'test' })
    expect(docks.sideWidth('end')).toBe('22rem')
    docks.showPanel('theme')
    expect(docks.sideWidth('end')).toBe('22rem')
    expect(docks.inset.value).toEqual({ start: '0rem', end: '22rem' })
    docks.resizeSide('end', 300)
    expect(docks.sideWidth('end')).toBe('18.75rem')
  })

  it('reads the layout and widths remembered with left and right sides, from before they were start and end', () => {
    localStorage.setItem('test:docks', JSON.stringify({ left: [['json']], right: [['layers'], ['insert']], floating: [] }))
    localStorage.setItem('test:side-widths-rem', JSON.stringify({ left: null, right: 18 }))
    const docks = useDocks({ panels: PANELS, storageKey: 'test' })
    expect(docks.groupsOn('end').map((group) => group.ids)).toEqual([['layers'], ['insert'], ['theme']])
    expect(docks.sideWidth('end')).toBe('18rem')
  })

  it('turns into a sheet as the window narrows to a phone’s, and back as it widens', () => {
    const docks = useDocks({ panels: PANELS, storageKey: 'test' })
    expect(docks.sheet.value).toBe(false)
    const resizeTo = (width: number) => {
      Object.defineProperty(window, 'innerWidth', { value: width, configurable: true })
      window.dispatchEvent(new Event('resize'))
    }
    try {
      resizeTo(400)
      expect(docks.sheet.value).toBe(true)
    } finally {
      resizeTo(1024)
    }
    expect(docks.sheet.value).toBe(false)
  })
})

describe('DockSide', () => {
  it('lays out each open group by the slot, marked for dropping onto, and leaves closed ones out', async () => {
    const docks = useDocks({ panels: PANELS, storageKey: 'test' })
    docks.showPanel('layers')
    const wrapper = mount(DockSide, {
      props: { docks, side: 'start' },
      slots: { group: ({ group }: { group: DockGroupView }) => h('p', `open: ${group.ids.join(',')}`) },
    })
    await nextTick()
    expect(wrapper.findAll('[data-dock-group]').map((g) => [g.attributes('data-dock-group'), g.text()])).toEqual([['start:0', 'open: layers']])
    expect(wrapper.element.style.width).toBe('17rem')
  })
})

describe('sharing a side’s height', () => {
  it('keeps a weight a group, by its first panel, and puts them back', () => {
    const docks = useDocks({ panels: PANELS, storageKey: 'test' })
    const [layers, insert] = docks.groupsOn('start')
    expect(docks.groupWeight(insert)).toBe(1)
    docks.setGroupWeights({ layers: 1.5, insert: 0.5 })
    expect([docks.groupWeight(layers), docks.groupWeight(insert)]).toEqual([1.5, 0.5])
    expect(useDocks({ panels: PANELS, storageKey: 'test' }).groupWeight(insert)).toBe(0.5)
    docks.setGroupWeights({ insert: null })
    expect(docks.groupWeight(insert)).toBe(1)
    docks.resetDocks()
    expect(docks.groupWeight(layers)).toBe(1)
  })

  it('starts a group at its first panel’s own weight, and goes back to it', () => {
    const panels: DockPanel[] = [
      { id: 'about', side: 'end', weight: 0.6 },
      { id: 'code', side: 'end', weight: 1.4 },
    ]
    const docks = useDocks({ panels, storageKey: 'test-weights' })
    const [about, code] = docks.groupsOn('end')
    expect([docks.groupWeight(about), docks.groupWeight(code)]).toEqual([0.6, 1.4])
    docks.setGroupWeights({ about: 1 })
    expect(docks.groupWeight(about)).toBe(1)
    docks.setGroupWeights({ about: null })
    expect(docks.groupWeight(about)).toBe(0.6)
  })

  it('draws a gap to drag between two groups that stretch, not by one that fits', async () => {
    const docks = useDocks({ panels: [...PANELS, { id: 'more', side: 'start' }], storageKey: 'test' })
    docks.showPanel('layers')
    docks.showPanel('insert')
    docks.showPanel('more')
    const wrapper = mount(DockSide, {
      props: { docks, side: 'start' },
      slots: { group: ({ group }: { group: DockGroupView }) => h('p', group.ids.join()) },
    })
    await nextTick()
    // Layers fits, so only Insert and More share theirs.
    expect(wrapper.findAll('[role="separator"][aria-orientation="horizontal"]').map((s) => s.attributes('aria-label'))).toEqual([
      'Resize Insert and more',
    ])
  })
})

describe('a group alone', () => {
  it('fills its side, whatever share it was dragged to beside another', async () => {
    const docks = useDocks({ panels: PANELS, storageKey: 'test' })
    docks.setGroupWeights({ insert: 0.4, layers: 1.6 })
    docks.showPanel('insert')
    const wrapper = mount(DockSide, {
      props: { docks, side: 'start' },
      slots: { group: ({ group }: { group: DockGroupView }) => h('p', group.ids.join()) },
    })
    await nextTick()
    expect(wrapper.find<HTMLElement>('[data-dock-group]').element.style.flex).toBe('1 1 0px')
  })
})

describe('DockDropZones', () => {
  it('draws only while a panel’s dragged, the target labelled', async () => {
    const docks = useDocks({ panels: PANELS, storageKey: 'test' })
    const wrapper = mount(DockDropZones, { props: { docks } })
    expect(wrapper.find('[data-dock-drop-zones]').exists()).toBe(false)
    const zone: DockDropZone = { rect: { left: 0, top: 0, width: 100, height: 100 }, to: { side: 'start', at: 0 } }
    docks.panelDrag.value = { id: 'json', x: 10, y: 10, zones: [zone], target: zone }
    await nextTick()
    expect(wrapper.findAll('[data-dock-drop-zones] span').map((s) => s.text())).toEqual(['Dock left', 'JSON'])
    const highlight = wrapper.find<HTMLElement>('[data-dock-highlight]').element.style
    expect([highlight.left, highlight.top, highlight.width, highlight.height]).toEqual(['0px', '0px', '100px', '100px'])
  })
})
