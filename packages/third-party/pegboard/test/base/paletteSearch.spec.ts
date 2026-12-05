import { describe, expect, it } from 'vite-plus/test'
import { searchPalette } from '@/components/base/BaseCommandPalette/scripts/paletteSearch'

const GROUPS = [
  { id: 'pages', label: 'Pages', items: [{ label: 'Home' }, { label: 'News' }, { label: 'Sport', suffix: 'Section' }] },
  { id: 'commands', label: 'Commands', items: [{ label: 'New page…' }, { label: 'Export…' }] },
  { id: 'none', items: [] },
]
const labels = (groups: ReturnType<typeof searchPalette>) => groups.map((group) => [group.id, group.items.map((command) => command.item.label)])

describe('searchPalette', () => {
  it('shows every group as it is while nothing’s typed, but those with nothing in them', () => {
    expect(labels(searchPalette(GROUPS, ''))).toEqual([
      ['pages', ['Home', 'News', 'Sport']],
      ['commands', ['New page…', 'Export…']],
    ])
  })

  it('finds what’s typed anywhere in a label or a suffix, its group first when it has the best match', () => {
    expect(labels(searchPalette(GROUPS, 'new'))).toEqual([
      ['pages', ['News']],
      ['commands', ['New page…']],
    ])
    expect(labels(searchPalette(GROUPS, 'section'))).toEqual([['pages', ['Sport']]])
  })

  it('shows no more of a group than its limit', () => {
    expect(labels(searchPalette(GROUPS, '', 2))[0]).toEqual(['pages', ['Home', 'News']])
  })

  it('marks the run of a label that matches what’s typed', () => {
    const [found] = searchPalette(GROUPS, 'port')
    expect(found!.items[0]!.label).toEqual([
      { text: 'S', marked: false },
      { text: 'port', marked: true },
    ])
  })
})
