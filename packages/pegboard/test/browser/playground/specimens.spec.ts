import { describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import { BaseButton } from '@/index'
import { SpecimenGrid, SpecimenItem, SpecimenRow, SpecimenSheet } from '../../../playground/app/specimens'
import { mountInApp } from '../mount'

describe('The playground’s specimen sheets', () => {
  it('draw a part for each row and column, each axis named, and rows of named parts', async () => {
    await mountInApp(() =>
      h(SpecimenSheet, null, () => [
        h(
          SpecimenGrid,
          { label: 'Variants', rows: ['solid', 'ghost'], columns: ['neutral', 'error'], rowName: (row: string) => row.toUpperCase() },
          { default: ({ row, column }: { row: string; column: string }) => h(BaseButton, { label: `${row} ${column}` }) },
        ),
        h(SpecimenRow, { label: 'Sizes', items: ['xs', 'xl'] }, { item: ({ item }: { item: string }) => h(BaseButton, { label: `Size ${item}` }) }),
        h(SpecimenRow, { label: 'States' }, () => h(SpecimenItem, { label: 'Disabled' }, () => h(BaseButton, { label: 'Off', disabled: true }))),
      ]),
    )
    await expect.element(page.getByRole('columnheader', { name: 'error' })).toBeVisible()
    await expect.element(page.getByRole('rowheader', { name: 'GHOST' })).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'ghost error' })).toBeVisible()
    await expect.element(page.getByRole('figure', { name: 'Sizes' }).getByText('xl', { exact: true })).toBeVisible()
    await expect.element(page.getByRole('figure', { name: 'States' }).getByText('Disabled')).toBeVisible()
  })
})
