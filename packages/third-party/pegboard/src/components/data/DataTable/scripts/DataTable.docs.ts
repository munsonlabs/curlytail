import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'Rows of data under their columns’ headings: sorted by a click on a heading, ticked a row at a time or all at once, opened to show more, and scrolled under a heading that stays.',
  props: {
    items: 'The rows, each an object with a value for each column’s `key`.',
    columns:
      'The columns, in order: each a `key` (the value it shows), a `label` (its heading), and whether it’s `sortable`, how it’s aligned (`align`), its `width`, and whether it stays as the table scrolls across (`sticky`, the first column only).',
    rowKey: 'What tells one row from another: the name of its value (`id`), or a function of the row.',
    rowLabel: 'What a row is called, in its checkbox’s and its button’s names: its key unless this says otherwise.',
    caption: 'What the table is, for a screen reader.',
    selectable: 'Draws a checkbox for each row, and one in the heading for every row at once.',
    expandable: 'Draws a button for each row that opens the `expanded` slot under it.',
    clickable: 'Each row can be clicked, or reached with Tab and pressed with Enter or Space, and says so with `select`.',
    manualSort: 'Leaves the rows in the order they’re given: the app sorts them when `sort` changes (on a server, say).',
    loading: 'Draws `loadingRows` rows of skeletons in place of the rows.',
    loadingRows: 'How many rows of skeletons it draws while it loads.',
    empty: 'What it says with no rows, in place of the `empty` label.',
    size: 'How tall its rows are, and how big their words: a step of the size scale.',
    variant: '`outline` draws its border and surface; `none` neither, as it is unset inside a `Card`, the card its frame.',
    ui: 'Classes for its parts: `root` (the scroll area), `table`, `caption`, `head`, `headCell`, `sortButton`, `body`, `row`, `cell`, `expandedRow`, `empty`.',
  },
  models: {
    sort: "The column it’s sorted by and which way (`{ key, direction: 'ascending' | 'descending' }`), or `undefined` for the order given.",
    selected: 'The keys of the rows ticked.',
    expanded: 'The keys of the rows open.',
  },
  events: { select: 'A row was clicked, or pressed with Enter or Space, while it’s `clickable`: the row.' },
  slots: {
    'cell-<key>': 'A cell of that column, in place of its value: `{ row, value, index }`.',
    'head-<key>': 'That column’s heading, in place of its label: `{ column }`.',
    expanded: 'What shows under a row that’s open: `{ row, index }`.',
    empty: 'What it shows with no rows.',
  },
  cssVariables: {
    '--data-table-max-height': 'How tall it grows before it scrolls, its headings staying.',
    '--data-table-radius': 'Its corners.',
    '--data-table-control-width': 'The width of the checkbox and open columns.',
    '--data-table-head-background': 'Its headings’ background, behind them as the rows scroll under.',
  },
  howItWorks: [
    'A sortable heading is a button: a click, Enter or Space sorts by it ascending, then descending, then as given. Its heading says which with `aria-sort`.',
    'It sorts the rows itself (`sortRows`: numbers and dates by size, words as a person reads them, empty values last), unless `manualSort`.',
    'The checkbox in the heading ticks every row, or none; it’s part-ticked while some are. Shift and a click ticks every row from the last one ticked.',
    'It scrolls inside itself, the headings staying at the top, and a `sticky` first column staying at the start, with the checkboxes before it, its edge drawn once the rows are scrolled under it.',
  ],
  tryIt: 'Sort by a column twice, tick a row then Shift-click another, and open a row.',
  usage: `<script setup lang="ts">
import { computed, ref } from 'vue'
import { DataTable, sortRows, type DataTableColumn, type DataTableKey, type DataTableSort } from '@munsonlabs/pegboard'

const stories = [
  { id: 1, title: 'Harbour reopens after storm', readers: 4200 },
  { id: 2, title: 'Late goal lifts the city', readers: 9100 },
]
const columns: DataTableColumn[] = [
  { key: 'title', label: 'Title', sortable: true },
  { key: 'readers', label: 'Readers', sortable: true, align: 'end' },
]
const sort = ref<DataTableSort>()
const selected = ref<DataTableKey[]>([])
const rows = computed(() => sortRows(stories, sort.value))
</script>

<template>
  <DataTable v-model:sort="sort" v-model:selected="selected" :items="rows" :columns="columns" caption="Stories" selectable manual-sort />
</template>`,
}
