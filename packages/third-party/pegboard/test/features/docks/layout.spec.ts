import { describe, expect, it } from 'vite-plus/test'
import { defaultDocks, locate, movePanel, reconcileDocks } from '@/features/docks/scripts/layout'
import type { DockPanel } from '@/types/docks'

const PANELS: DockPanel[] = [
  { id: 'layers', side: 'start' },
  { id: 'insert', side: 'start' },
  { id: 'design', side: 'end', float: true },
  { id: 'theme', side: 'end', group: 'theme' },
  { id: 'json', side: 'end' },
]

describe('docks', () => {
  it('start on their side, each in a group of its own unless they share one, floating if they float', () => {
    expect(defaultDocks(PANELS)).toEqual({ start: [['layers'], ['insert']], end: [['theme'], ['json']], floating: ['design'] })
    expect(
      defaultDocks([
        { id: 'a', group: 'x' },
        { id: 'b', group: 'x' },
      ]).start,
    ).toEqual([['a', 'b']])
  })

  it('keep what was remembered, dropping panels that are gone and placing new ones where they start', () => {
    const saved = { start: [['json', 'gone']], end: [['layers']], floating: [] }
    expect(reconcileDocks(saved, PANELS)).toEqual({ start: [['json'], ['insert']], end: [['layers'], ['theme']], floating: ['design'] })
    expect(reconcileDocks('nonsense', PANELS)).toEqual(defaultDocks(PANELS))
  })

  it('read a layout remembered with left and right sides, from before they were start and end, as start and end', () => {
    const saved = { left: [['json']], right: [['layers']], floating: [] }
    expect(reconcileDocks(saved, PANELS)).toEqual({ start: [['json'], ['insert']], end: [['layers'], ['theme']], floating: ['design'] })
  })

  it('move a panel into a group as a tab, into a group of its own, or to float', () => {
    const docks = defaultDocks(PANELS)
    expect(movePanel(docks, 'json', { side: 'start', group: 0, tab: true })).toEqual({
      start: [['layers', 'json'], ['insert']],
      end: [['theme']],
      floating: ['design'],
    })
    expect(movePanel(docks, 'theme', { side: 'start', at: 1 }).start).toEqual([['layers'], ['theme'], ['insert']])
    expect(movePanel(docks, 'json', { floating: true }).floating).toEqual(['design', 'json'])
    // A group of one moved below itself lands where it was aimed, the emptied group gone.
    expect(movePanel(docks, 'theme', { side: 'end', at: 2 }).end).toEqual([['json'], ['theme']])
  })

  it('find a panel', () => {
    const docks = defaultDocks(PANELS)
    expect(locate(docks, 'json')).toEqual({ side: 'end', group: 1 })
    expect(locate(docks, 'design')).toEqual({ floating: true })
    expect(locate(docks, 'nope')).toBeUndefined()
  })
})
