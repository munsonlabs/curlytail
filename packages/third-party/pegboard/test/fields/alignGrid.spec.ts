import { describe, expect, it } from 'vite-plus/test'
import { mount, type VueWrapper } from '@vue/test-utils'
import AlignGrid from '@/components/fields/AlignGrid/AlignGrid.vue'

const checked = (grid: VueWrapper) =>
  grid
    .findAll('[role="radio"]')
    .filter((cell) => cell.attributes('aria-checked') === 'true')
    .map((cell) => cell.attributes('aria-label'))

describe('AlignGrid', () => {
  it('marks the one cell that is chosen, of nine', () => {
    const grid = mount(AlignGrid, { props: { modelValue: { x: 'center', y: 'end' } } })
    expect(grid.findAll('[role="radio"]')).toHaveLength(9)
    expect(checked(grid)).toEqual(['end center'])
  })

  it('marks a whole row or column when an axis stretches', () => {
    const grid = mount(AlignGrid, { props: { modelValue: { x: 'stretch', y: 'start' } } })
    expect(checked(grid)).toEqual(['start start', 'start center', 'start end'])
  })

  it('picks the cell that is clicked', async () => {
    const grid = mount(AlignGrid, { props: { modelValue: { x: 'start', y: 'start' } } })
    await grid.find('[aria-label="center end"]').trigger('click')
    expect(grid.emitted('update:modelValue')).toEqual([[{ x: 'end', y: 'center' }]])
  })
})
