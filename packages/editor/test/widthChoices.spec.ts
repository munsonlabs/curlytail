import { describe, expect, it } from 'vite-plus/test'
import { widthChoices } from '../src/canvas/options'

describe('the canvas’s widths', () => {
  it('are its own, and those the open widget’s page draws it at, but for one it already has', () => {
    const drawnWidths = {
      card: [
        { label: 'On a phone', value: 318 },
        { label: 'On a tablet', value: 360 },
      ],
    }
    expect(widthChoices({ drawnWidths, selectedId: 'card' }).map((each) => [each.label, each.value])).toEqual([
      ['Narrow', 280],
      ['Medium', 360],
      ['Wide', 520],
      ['On a phone', 318],
    ])
    expect(widthChoices({ drawnWidths, selectedId: 'quote' })).toHaveLength(3)
  })
})
