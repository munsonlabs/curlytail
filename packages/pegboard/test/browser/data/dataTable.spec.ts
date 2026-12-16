import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h, ref, type Component } from 'vue'
import DataTable from '@/components/data/DataTable/DataTable.vue'
import type { DataTableColumn, DataTableKey, DataTableSort } from '@/components/data/DataTable/scripts/DataTable.types'
import { mountInApp } from '../mount'

interface Story {
  id: number
  title: string
  readers: number
}

const STORIES: Story[] = [
  { id: 1, title: 'Bridge', readers: 30 },
  { id: 2, title: 'Arcade', readers: 10 },
  { id: 3, title: 'Canal', readers: 20 },
]
const COLUMNS: DataTableColumn[] = [
  { key: 'title', label: 'Title', sortable: true },
  { key: 'readers', label: 'Readers', sortable: true, align: 'end' },
]
const titles = () => [...document.querySelectorAll('tbody tr')].map((row) => row.querySelectorAll('td')[0]?.textContent?.trim())

async function mountTable(options: Record<string, unknown> = {}) {
  const sort = ref<DataTableSort>()
  const selected = ref<DataTableKey[]>([])
  const expanded = ref<DataTableKey[]>([])
  const chosen: Story[] = []
  await mountInApp(() =>
    h(
      DataTable as Component,
      {
        items: STORIES,
        columns: COLUMNS,
        caption: 'Stories',
        rowLabel: (story: Story) => story.title,
        sort: sort.value,
        'onUpdate:sort': (next: DataTableSort | undefined) => (sort.value = next),
        selected: selected.value,
        'onUpdate:selected': (next: DataTableKey[]) => (selected.value = next),
        expanded: expanded.value,
        'onUpdate:expanded': (next: DataTableKey[]) => (expanded.value = next),
        onSelect: (story: Story) => chosen.push(story),
        ...options,
      },
      { expanded: ({ row }: { row: Story }) => h('p', `${row.title} in full`) },
    ),
  )
  return { sort, selected, expanded, chosen }
}

describe('DataTable', () => {
  it('sorts by a heading clicked or pressed: ascending, descending, then as given, saying so with aria-sort', async () => {
    const { sort } = await mountTable()
    const heading = page.getByRole('columnheader', { name: 'Title' })
    const button = page.getByRole('button', { name: 'Title' })
    await expect.element(heading).toHaveAttribute('aria-sort', 'none')
    expect(titles()).toEqual(['Bridge', 'Arcade', 'Canal'])

    await button.click()
    expect(sort.value).toEqual({ key: 'title', direction: 'ascending' })
    await expect.element(heading).toHaveAttribute('aria-sort', 'ascending')
    expect(titles()).toEqual(['Arcade', 'Bridge', 'Canal'])

    button.element().focus()
    await userEvent.keyboard('{Enter}')
    await expect.element(heading).toHaveAttribute('aria-sort', 'descending')
    expect(titles()).toEqual(['Canal', 'Bridge', 'Arcade'])

    await userEvent.keyboard(' ')
    expect(sort.value).toBeUndefined()
    await expect.element(heading).toHaveAttribute('aria-sort', 'none')
    expect(titles()).toEqual(['Bridge', 'Arcade', 'Canal'])

    await page.getByRole('button', { name: 'Readers' }).click()
    await expect.element(page.getByRole('columnheader', { name: 'Readers' })).toHaveAttribute('aria-sort', 'ascending')
    expect(titles()).toEqual(['Arcade', 'Canal', 'Bridge'])
  })

  it('leaves the rows in the order given while it’s sorted manually', async () => {
    const { sort } = await mountTable({ manualSort: true })
    await page.getByRole('button', { name: 'Title' }).click()
    expect(sort.value).toEqual({ key: 'title', direction: 'ascending' })
    expect(titles()).toEqual(['Bridge', 'Arcade', 'Canal'])
  })

  it('ticks rows into its v-model, every row from the heading, part-ticked while some are', async () => {
    const { selected } = await mountTable({ selectable: true })
    const every = page.getByRole('checkbox', { name: 'Select every row' })
    await expect.element(every).toHaveAttribute('aria-checked', 'false')

    await page.getByRole('checkbox', { name: 'Select Arcade' }).click()
    expect(selected.value).toEqual([2])
    await expect.element(every).toHaveAttribute('aria-checked', 'mixed')

    await every.click()
    expect([...selected.value].sort((first, second) => Number(first) - Number(second))).toEqual([1, 2, 3])
    await expect.element(every).toHaveAttribute('aria-checked', 'true')
    await expect.element(page.getByRole('checkbox', { name: 'Select Canal' })).toHaveAttribute('aria-checked', 'true')

    await every.click()
    expect(selected.value).toEqual([])
    await expect.element(every).toHaveAttribute('aria-checked', 'false')
  })

  it('ticks every row between with Shift and a click', async () => {
    const { selected } = await mountTable({ selectable: true })
    await page.getByRole('checkbox', { name: 'Select Bridge' }).click()
    await page.getByRole('checkbox', { name: 'Select Canal' }).click({ modifiers: ['Shift'] })
    expect([...selected.value].sort((first, second) => Number(first) - Number(second))).toEqual([1, 2, 3])
  })

  it('says a row was chosen when it’s clicked or pressed, but not when its checkbox is', async () => {
    const { chosen } = await mountTable({ selectable: true, clickable: true })
    await page.getByRole('cell', { name: 'Canal', exact: true }).click()
    expect(chosen.map((story) => story.title)).toEqual(['Canal'])

    await page.getByRole('checkbox', { name: 'Select Arcade' }).click()
    expect(chosen).toHaveLength(1)

    const row = page.getByRole('row', { name: /Bridge/ }).element() as HTMLElement
    row.focus()
    await userEvent.keyboard('{Enter}')
    expect(chosen.map((story) => story.title)).toEqual(['Canal', 'Bridge'])
  })

  it('opens a row to show more under it, into its v-model', async () => {
    const { expanded } = await mountTable({ expandable: true })
    const open = page.getByRole('button', { name: 'Show more of Canal' })
    await expect.element(open).toHaveAttribute('aria-expanded', 'false')
    await open.click()
    expect(expanded.value).toEqual([3])
    await expect.element(page.getByText('Canal in full')).toBeVisible()
    const close = page.getByRole('button', { name: 'Show less of Canal' })
    await expect.element(close).toHaveAttribute('aria-expanded', 'true')
    expect(document.getElementById(close.element().getAttribute('aria-controls')!)?.textContent).toBe('Canal in full')
    await close.click()
    expect(expanded.value).toEqual([])
    await expect.element(page.getByText('Canal in full')).not.toBeInTheDocument()
  })

  it('draws skeletons while it loads, and says when there’s nothing', async () => {
    await mountTable({ loading: true, loadingRows: 4, selectable: true })
    await expect.element(page.getByRole('table')).toHaveAttribute('aria-busy', 'true')
    expect(document.querySelectorAll('tbody tr')).toHaveLength(4)
    expect(document.querySelectorAll('.data-table-skeleton')).toHaveLength(12)
    await expect.element(page.getByRole('checkbox', { name: 'Select every row' })).toBeDisabled()
  })

  it('says it has nothing, in its own words or the empty slot’s', async () => {
    await mountTable({ items: [], empty: 'No stories yet.' })
    await expect.element(page.getByText('No stories yet.')).toBeVisible()
    expect(page.getByRole('cell').element().getAttribute('colspan')).toBe('2')
  })

  it('draws its sticky column’s edge only once it’s scrolled across', async () => {
    const wide = [...COLUMNS, { key: 'id', label: 'Number', width: '40rem' }]
    await mountInApp(() =>
      h('div', { style: 'width: 320px' }, [h(DataTable as Component, { items: STORIES, columns: [{ ...wide[0], sticky: true }, ...wide.slice(1)] })]),
    )
    const table = document.querySelector<HTMLElement>('.data-table')!
    const edge = () => getComputedStyle(document.querySelector('.data-table-cell[data-sticky]')!).boxShadow
    expect(table.hasAttribute('data-scrolled')).toBe(false)
    expect(edge()).toBe('none')
    table.scrollLeft = 120
    await expect.element(page.getByRole('table')).toBeVisible()
    await expect.poll(() => table.hasAttribute('data-scrolled')).toBe(true)
    expect(edge()).not.toBe('none')
  })
})
