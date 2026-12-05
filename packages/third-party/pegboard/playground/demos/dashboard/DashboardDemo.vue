<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  BarChart,
  BaseAvatar,
  BaseAvatarGroup,
  BaseBadge,
  BaseButton,
  BaseDropdownMenu,
  BaseSeparator,
  BaseTooltip,
  Card,
  DashboardGroup,
  DashboardNavbar,
  DashboardPageHeader,
  DashboardPanel,
  DashboardSidebar,
  DashboardSwitcher,
  DataTable,
  DescriptionList,
  EditorSegmented,
  LineChart,
  Pagination,
  Sparkline,
  ThemeButton,
  StatGrid,
  StatTile,
  UserItem,
  sortRows,
  useThemeMenu,
  type BaseMenuItem,
  type DashboardNavItem,
  type DataTableColumn,
  type DataTableKey,
  type DataTableSort,
} from '@munsonlabs/pegboard'
import { DEVICES, NOW, PERIODS, STORIES, publishedWithin, storiesBySection, type Range, type Story } from './scripts/newsroom'

const current = ref('Overview')
const range = ref<Range>('week')
const period = computed(() => PERIODS[range.value])

const stories = ref<Story[]>(STORIES.map((story) => ({ ...story })))
const drafts = computed(() => stories.value.filter((story) => story.status === 'Draft').length)
const storiesInRange = computed(() => stories.value.filter((story) => publishedWithin(story, period.value)))

const place = (label: string, icon?: string, more: Partial<DashboardNavItem> = {}): DashboardNavItem => ({
  label,
  icon,
  active: current.value === label,
  ...more,
})
const nav = computed<DashboardNavItem[]>(() => [
  place('Overview', 'i-lucide-house'),
  place('Stories', 'i-lucide-newspaper', { badge: drafts.value || undefined }),
  place('Readers', 'i-lucide-users'),
  place('Settings', 'i-lucide-settings'),
  { type: 'label', label: 'Sections' },
  place('News', 'i-lucide-folder', { children: [place('Local'), place('World')] }),
  place('Sport', 'i-lucide-trophy'),
  place('Culture', 'i-lucide-palette'),
])
// On a phone, what doesn't fit along the top is in ⋯, as the playground's own bar folds.
const theme = useThemeMenu()
const moreItems = computed<BaseMenuItem[][]>(() => [[{ label: 'Notifications', icon: 'i-lucide-bell' }, theme.item.value]])

const publication = ref('Harbour Post')
const PUBLICATIONS = [
  { label: 'Harbour Post', description: 'Daily news, 114k readers' },
  { label: 'Harbour Weekend', description: 'Saturday magazine, 38k readers' },
  { label: 'Fieldnotes', description: 'Newsletter, 9k subscribers', avatar: { text: 'F' } },
]
const NEW_PUBLICATION = [{ label: 'New publication', icon: 'i-lucide-plus' }]
const ACCOUNT = [
  [
    { label: 'Profile', icon: 'i-lucide-user' },
    { label: 'Settings', icon: 'i-lucide-settings' },
  ],
  [{ label: 'Sign out', icon: 'i-lucide-log-out' }],
]
const RANGES = Object.entries(PERIODS).map(([value, { label }]) => ({ value, label }))
const setRange = (value: string) => (range.value = value as Range)
const EDITING_NOW = [{ alt: 'Grace Hopper' }, { alt: 'Alan Turing' }, { alt: 'Mary Somerville' }, { alt: 'Charles Babbage' }]

const COLUMNS: DataTableColumn[] = [
  { key: 'title', label: 'Title', sortable: true, sticky: true, width: '15rem' },
  { key: 'section', label: 'Section', sortable: true },
  { key: 'author', label: 'Author', sortable: true },
  { key: 'status', label: 'Status' },
  { key: 'readers', label: 'Readers', sortable: true, align: 'end' },
  { key: 'published', label: 'Published', sortable: true, align: 'end' },
]
const STATUS_COLOURS = { Live: 'success', Draft: 'neutral', Scheduled: 'info' } as const
const PAGE_SIZE = 6

const sort = ref<DataTableSort>({ key: 'published', direction: 'descending' })
const selected = ref<DataTableKey[]>([])
const page = ref(1)
const shownStories = computed(() => sortRows(storiesInRange.value, sort.value).slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE))
watch([sort, range], () => (page.value = 1))
watch(range, () => (selected.value = []))

function publishSelected() {
  for (const story of stories.value) if (selected.value.includes(story.id)) story.status = 'Live'
  selected.value = []
}

const mostRead = computed(() => sortRows(storiesInRange.value, { key: 'readers', direction: 'descending' })[0])
const mostReadDetails = computed(() => [
  { label: 'Section', value: mostRead.value.section },
  { label: 'Author', value: mostRead.value.author },
  { label: 'Readers', value: count(mostRead.value.readers) },
  { label: 'Published', value: published(mostRead.value.published) },
])

const initials = (name: string) =>
  name
    .split(' ')
    .map((word) => word[0])
    .join('')
const count = (value: number) => value.toLocaleString('en-GB')
function published(date: Date) {
  const hours = Math.round((NOW.getTime() - date.getTime()) / 3_600_000)
  return hours < 24 ? `${hours}h ago` : date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}
</script>

<template>
  <DashboardGroup v-slot="{ narrow }" storage-key="pegboard-playground:dashboard">
    <DashboardNavbar :title="current">
      <template #leading>
        <DashboardSwitcher v-model="publication" :items="PUBLICATIONS" :actions="NEW_PUBLICATION" :collapsed="narrow" />
        <span class="dashboard-demo-slash" aria-hidden="true">/</span>
      </template>
      <template #right>
        <BaseTooltip text="Search">
          <BaseButton icon="i-lucide-search" color="neutral" variant="ghost" aria-label="Search" />
        </BaseTooltip>
        <template v-if="!narrow">
          <BaseTooltip text="Notifications">
            <BaseButton icon="i-lucide-bell" color="neutral" variant="ghost" aria-label="Notifications" />
          </BaseTooltip>
          <ThemeButton />
        </template>
        <BaseDropdownMenu v-else :items="moreItems" :content="{ align: 'end' }">
          <BaseButton icon="i-lucide-ellipsis" color="neutral" variant="ghost" aria-label="More" />
        </BaseDropdownMenu>
        <BaseSeparator orientation="vertical" decorative />
        <BaseButton icon="i-lucide-plus" :label="narrow ? undefined : 'New story'" aria-label="New story" color="neutral" />
        <BaseSeparator orientation="vertical" decorative />
      </template>
      <template #trailing><UserItem name="Ada Lovelace" description="ada@harbourpost.test" :items="ACCOUNT" /></template>
    </DashboardNavbar>

    <DashboardSidebar :items="nav" resizable collapsible mobile="tabs" @select="(item) => (current = item.label)" />

    <DashboardPanel id="main">
      <div class="dashboard-demo-page">
        <DashboardPageHeader
          as="h2"
          title="Newsroom"
          :title-muted="period.label.toLowerCase()"
          :description="`How ${publication} is read, and what’s being written.`"
        >
          <template #actions>
            <BaseAvatarGroup :items="EDITING_NOW" :max="3" size="xs" />
            <EditorSegmented :model-value="range" :items="RANGES" label="Range" class="dashboard-demo-range" @update:model-value="setRange" />
          </template>
        </DashboardPageHeader>

        <StatGrid variant="joined" min="12rem">
          <StatTile
            v-for="stat in period.stats"
            :key="stat.label"
            :label="stat.label"
            :value="stat.value"
            :change="stat.change"
            :comparison="period.comparison"
            chart="side"
          >
            <template #chart>
              <Sparkline :values="stat.trend" variant="area" :label="`${stat.label}, ${period.label.toLowerCase()}`" />
            </template>
          </StatTile>
        </StatGrid>

        <div class="dashboard-demo-row">
          <Card title="Readers by device" :description="period.label">
            <LineChart label="Readers by device" :items="period.readersByDevice" :series="DEVICES" class="dashboard-demo-chart" />
          </Card>
          <Card title="Stories by section" :description="`${storiesInRange.length} stories, ${period.label.toLowerCase()}`">
            <BarChart
              label="Stories by section"
              :items="storiesBySection(storiesInRange)"
              orientation="horizontal"
              tone="soft"
              :gridlines="false"
              class="dashboard-demo-chart"
            />
          </Card>
        </div>

        <div class="dashboard-demo-row">
          <Card title="Stories" :description="period.label" :ui="{ body: 'dashboard-demo-table' }">
            <template #actions>
              <BaseButton
                v-if="selected.length"
                icon="i-lucide-send"
                :label="`Publish ${selected.length}`"
                color="neutral"
                variant="outline"
                size="sm"
                @click="publishSelected"
              />
            </template>
            <DataTable
              v-model:sort="sort"
              v-model:selected="selected"
              :items="shownStories"
              :columns="COLUMNS"
              :row-label="(story) => story.title"
              caption="Stories"
              size="sm"
              variant="none"
              selectable
              manual-sort
            >
              <template #cell-author="{ row }">
                <span class="dashboard-demo-author">
                  <BaseAvatar :text="initials(row.author)" size="xs" />
                  {{ row.author }}
                </span>
              </template>
              <template #cell-status="{ row }">
                <BaseBadge :label="row.status" :color="STATUS_COLOURS[row.status]" variant="soft" size="sm" />
              </template>
              <template #cell-readers="{ row }">{{ row.status === 'Live' ? count(row.readers) : '–' }}</template>
              <template #cell-published="{ row }">{{ published(row.published) }}</template>
            </DataTable>
            <template #footer>
              <span>{{ storiesInRange.length }} stories</span>
              <Pagination v-model:page="page" :total="storiesInRange.length" :page-size="PAGE_SIZE" size="sm" class="dashboard-demo-pages" />
            </template>
          </Card>
          <Card v-if="mostRead" title="Most read" :description="period.label">
            <p class="dashboard-demo-headline">{{ mostRead.title }}</p>
            <DescriptionList :items="mostReadDetails">
              <template #value="{ item }">
                <span v-if="item.label === 'Author'" class="dashboard-demo-author">
                  <BaseAvatar :text="initials(String(item.value))" size="xs" />
                  {{ item.value }}
                </span>
                <template v-else>{{ item.value }}</template>
              </template>
            </DescriptionList>
          </Card>
        </div>
      </div>
    </DashboardPanel>
  </DashboardGroup>
</template>

<style scoped>
.dashboard-demo-slash {
  font-size: 0.875rem;
  color: var(--editor-text-dimmed);
}
.dashboard-demo-page {
  display: grid;
  gap: 1.25rem;
  container-type: inline-size;
}
.dashboard-demo-row {
  display: grid;
  gap: 1rem;
}
@container (min-width: 52rem) {
  .dashboard-demo-row {
    grid-template-columns: 2fr 1fr;
  }
}
.dashboard-demo-range {
  --editor-segmented-height: 1.5rem;
}
.dashboard-demo-chart {
  --line-chart-height: 14rem;
  --bar-chart-height: 14rem;
}
:deep(.dashboard-demo-table) {
  padding: 0.5rem 0 0;
}
.dashboard-demo-author {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  white-space: nowrap;
}
.dashboard-demo-pages {
  margin-inline-start: auto;
}
.dashboard-demo-headline {
  margin-block-end: 0.75rem;
  font-weight: 600;
}
</style>
