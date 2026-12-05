<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  BaseBadge,
  BaseButton,
  BaseSwitch,
  DataTable,
  Pagination,
  sortRows,
  type BaseSize,
  type DataTableColumn,
  type DataTableKey,
  type DataTableSort,
} from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

interface Story {
  id: number
  title: string
  section: string
  status: 'Live' | 'Draft' | 'Scheduled'
  readers: number
  published: string
}

const SECTIONS = ['News', 'Sport', 'Culture', 'Travel', 'Food']
const STATUSES: Story['status'][] = ['Live', 'Live', 'Draft', 'Scheduled']
const TITLES = [
  'Harbour reopens after storm',
  'Late goal lifts the city',
  'A gallery in a lighthouse',
  'Night trains across the Alps',
  'The best bakeries on the coast',
  'Council votes on the new bridge',
  'Cup final tickets go on sale',
  'Folk festival returns',
  'A week on the islands',
  'Ten soups for the winter',
  'Schools to open later',
  'Record crowd at the marathon',
]
const STORIES: Story[] = Array.from({ length: 23 }, (_, index) => ({
  id: index + 1,
  title: TITLES[index % TITLES.length] + (index >= TITLES.length ? ', part two' : ''),
  section: SECTIONS[index % SECTIONS.length],
  status: STATUSES[index % STATUSES.length],
  readers: ((index * 7919) % 48000) + 120,
  published: `2026-${String((index % 11) + 1).padStart(2, '0')}-${String((index % 27) + 1).padStart(2, '0')}`,
}))

const COLUMNS: DataTableColumn[] = [
  { key: 'title', label: 'Title', sortable: true, sticky: true, width: '14rem' },
  { key: 'section', label: 'Section', sortable: true },
  { key: 'status', label: 'Status' },
  { key: 'readers', label: 'Readers', sortable: true, align: 'end' },
  { key: 'published', label: 'Published', sortable: true, align: 'end' },
]
const SHORT_COLUMNS = COLUMNS.slice(0, 2)
const SIZES: BaseSize[] = ['xs', 'sm', 'md', 'lg', 'xl']
const STATUS_COLOURS = { Live: 'success', Draft: 'neutral', Scheduled: 'info' } as const
const PAGE_SIZE = 5

const sort = ref<DataTableSort>()
const selected = ref<DataTableKey[]>([])
const expanded = ref<DataTableKey[]>([2])
const page = ref(1)
const loading = ref(false)
const empty = ref(false)
const opened = ref<Story>()

const stories = computed(() => (empty.value ? [] : sortRows(STORIES, sort.value)))
const shownStories = computed(() => stories.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE))
watch(sort, () => (page.value = 1))

const readers = (value: unknown) => Number(value).toLocaleString('en-GB')
const date = (value: unknown) => new Date(String(value)).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="A page of stories: sorted, ticked, opened, a page at a time">
      <div class="table-demo">
        <div class="table-demo-bar">
          <BaseSwitch v-model="loading" label="Loading" size="sm" />
          <BaseSwitch v-model="empty" label="Empty" size="sm" />
          <span class="table-demo-status">{{ selected.length }} ticked{{ opened ? `, opened “${opened.title}”` : '' }}</span>
        </div>
        <DataTable
          v-model:sort="sort"
          v-model:selected="selected"
          :items="shownStories"
          :columns="COLUMNS"
          :row-label="(story) => story.title"
          :loading="loading"
          :loading-rows="PAGE_SIZE"
          caption="Stories"
          selectable
          clickable
          manual-sort
          @select="opened = $event"
        >
          <template #cell-status="{ value }">
            <BaseBadge :label="String(value)" :color="STATUS_COLOURS[value as Story['status']]" variant="soft" size="sm" />
          </template>
          <template #cell-readers="{ value }">{{ readers(value) }}</template>
          <template #cell-published="{ value }">{{ date(value) }}</template>
          <template #empty>
            <div class="table-demo-empty">
              <p>No stories match.</p>
              <BaseButton label="Show every story" color="neutral" variant="outline" size="sm" @click="empty = false" />
            </div>
          </template>
        </DataTable>
        <div class="table-demo-foot">
          <span class="table-demo-status">{{ stories.length }} stories</span>
          <Pagination v-model:page="page" :total="stories.length" :page-size="PAGE_SIZE" :disabled="loading" />
        </div>
      </div>
    </SpecimenRow>

    <SpecimenRow label="Sizes" :items="SIZES">
      <template #item="{ item }">
        <DataTable :items="STORIES.slice(0, 2)" :columns="SHORT_COLUMNS" :size="item" :caption="`Stories, ${item}`" selectable />
      </template>
    </SpecimenRow>

    <SpecimenRow label="States">
      <SpecimenItem label="Loading">
        <DataTable :items="[]" :columns="SHORT_COLUMNS" loading :loading-rows="3" caption="Loading stories" class="table-demo-small" />
      </SpecimenItem>
      <SpecimenItem label="Empty">
        <DataTable :items="[]" :columns="SHORT_COLUMNS" caption="No stories" class="table-demo-small" />
      </SpecimenItem>
      <SpecimenItem label="Sorted, some ticked">
        <DataTable
          :items="STORIES.slice(0, 3)"
          :columns="SHORT_COLUMNS"
          :sort="{ key: 'title', direction: 'descending' }"
          :selected="[1]"
          caption="Sorted stories"
          selectable
          class="table-demo-small"
        />
      </SpecimenItem>
    </SpecimenRow>

    <SpecimenRow label="Rows opened to show more, and a first column that stays as it scrolls across">
      <DataTable
        v-model:expanded="expanded"
        :items="STORIES.slice(0, 4)"
        :columns="COLUMNS"
        :row-label="(story) => story.title"
        caption="Stories with their details"
        expandable
        class="table-demo-narrow"
      >
        <template #expanded="{ row }">
          <p class="table-demo-detail">{{ row.title }}: {{ readers(row.readers) }} readers in {{ row.section }} since {{ date(row.published) }}.</p>
        </template>
      </DataTable>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.table-demo {
  display: grid;
  gap: 0.75rem;
  width: 48rem;
  max-width: 100%;
}
.table-demo-bar,
.table-demo-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1.25rem;
}
.table-demo-foot {
  justify-content: space-between;
}
.table-demo-status {
  color: var(--editor-text-muted);
  font-size: 0.75rem;
}
.table-demo-empty {
  display: grid;
  justify-items: center;
  gap: 0.75rem;
  padding: 2rem 1rem;
  color: var(--editor-text-muted);
}
.table-demo-small {
  width: 16rem;
}
.table-demo-narrow {
  width: 26rem;
  max-width: 100%;
}
.table-demo-detail {
  color: var(--editor-text-muted);
}
</style>
