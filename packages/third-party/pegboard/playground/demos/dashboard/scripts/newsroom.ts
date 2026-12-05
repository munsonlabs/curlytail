import type { ChartItem, ChartSeries, StatTileChange } from '@munsonlabs/pegboard'

export type Range = 'day' | 'week' | 'month'
export type StoryStatus = 'Live' | 'Draft' | 'Scheduled'

export interface Story {
  id: number
  title: string
  section: string
  author: string
  status: StoryStatus
  readers: number
  published: Date
}

export interface Stat {
  label: string
  value: string
  change: StatTileChange
  trend: number[]
}

export interface Period {
  label: string
  comparison: string
  hours: number
  readersByDevice: ChartItem[]
  stats: Stat[]
}

export const NOW = new Date('2026-12-04T10:00:00')
export const SECTIONS = ['News', 'Sport', 'Culture', 'Business', 'Travel']
export const DEVICES: ChartSeries[] = [
  { key: 'phone', label: 'Phone' },
  { key: 'desktop', label: 'Desktop' },
  { key: 'tablet', label: 'Tablet' },
]

const AUTHORS = ['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Mary Somerville', 'Charles Babbage']
const STORIES_SEEN: [title: string, section: string, hoursAgo: number, readers: number, status?: StoryStatus][] = [
  ['Harbour reopens after the storm', 'News', 2, 4820],
  ['Late goal lifts the city', 'Sport', 4, 3910],
  ['A gallery in a lighthouse', 'Culture', 6, 1240],
  ['Council votes on the new bridge', 'News', 9, 2760],
  ['Ferry fares to rise in spring', 'Business', 13, 1980],
  ['Ten soups for the winter', 'Culture', 18, 0, 'Draft'],
  ['Night trains across the Alps', 'Travel', 20, 0, 'Scheduled'],
  ['Cup final tickets go on sale', 'Sport', 28, 6120],
  ['Schools to open later', 'News', 35, 5340],
  ['The best bakeries on the coast', 'Travel', 47, 2210],
  ['Folk festival returns', 'Culture', 58, 1870],
  ['Record crowd at the marathon', 'Sport', 70, 4480],
  ['Fish market moves to the quay', 'Business', 84, 1320],
  ['A week on the islands', 'Travel', 96, 2940],
  ['New lifeboat named', 'News', 110, 1760],
  ['Choir sings for the harbour', 'Culture', 126, 980],
  ['Shipyard takes on apprentices', 'Business', 140, 1430],
  ['Rowing club wins at the regatta', 'Sport', 151, 2050],
  ['Storm warnings for the weekend', 'News', 160, 7310],
  ['Lighthouse keepers remembered', 'Culture', 190, 1690],
  ['Coastal path closed for repairs', 'Travel', 230, 2580],
  ['Bakery wins a national prize', 'Business', 270, 3120],
  ['Youth team reaches the final', 'Sport', 320, 2890],
  ['Tide tables for the new year', 'News', 380, 4010],
  ['Walking the old railway line', 'Travel', 440, 1940],
  ['Market hall to get a new roof', 'Business', 500, 1210],
  ['Poets read on the pier', 'Culture', 560, 860],
  ['Harbour master retires', 'News', 620, 3350],
  ['Swimmers brave the winter sea', 'Sport', 680, 2470],
  ['Ferry timetable changes', 'Travel', 710, 3680],
]

export const STORIES: Story[] = STORIES_SEEN.map(([title, section, hoursAgo, readers, status = 'Live'], index) => ({
  id: index + 1,
  title,
  section,
  author: AUTHORS[index % AUTHORS.length],
  status,
  readers,
  published: new Date(NOW.getTime() - hoursAgo * 3_600_000),
}))

const byDevice = (labels: string[], phone: number[], desktop: number[], tablet: number[]): ChartItem[] =>
  labels.map((label, index) => ({ label, phone: phone[index], desktop: desktop[index], tablet: tablet[index] }))

function readers(readersByDevice: ChartItem[], change: StatTileChange): Stat {
  const trend = readersByDevice.map((item) => DEVICES.reduce((total, device) => total + Number(item[device.key]), 0))
  const total = trend.reduce((sum, each) => sum + each, 0)
  return { label: 'Readers', value: total.toLocaleString('en-GB'), change, trend }
}

const DAY = byDevice(
  ['00:00', '03:00', '06:00', '09:00', '12:00', '15:00', '18:00', '21:00'],
  [310, 120, 640, 1480, 1320, 1190, 1710, 1260],
  [80, 30, 220, 1240, 1380, 1290, 640, 310],
  [60, 20, 90, 210, 260, 240, 420, 380],
)
const WEEK = byDevice(
  ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  [8420, 8910, 9240, 8870, 9630, 11240, 10480],
  [6120, 6380, 6510, 6290, 5940, 2310, 2080],
  [1430, 1390, 1510, 1470, 1620, 2240, 2410],
)
const MONTH = byDevice(
  ['4 Nov', '11 Nov', '18 Nov', '25 Nov', '2 Dec'],
  [58200, 61400, 63900, 62100, 68700],
  [34100, 35200, 33800, 36400, 37900],
  [10200, 9800, 10900, 11300, 12100],
)

export const PERIODS: Record<Range, Period> = {
  day: {
    label: 'Today',
    comparison: 'vs yesterday',
    hours: 24,
    readersByDevice: DAY,
    stats: [
      readers(DAY, { value: '6%', direction: 'up' }),
      { label: 'New subscribers', value: '42', change: { value: '11%', direction: 'up' }, trend: [1, 0, 3, 8, 6, 9, 11, 4] },
      { label: 'Average read', value: '3.4 min', change: { value: '0%', direction: 'flat' }, trend: [3.1, 3.6, 3.2, 3.5, 3.4, 3.3, 3.6, 3.4] },
      { label: 'Bounce rate', value: '41%', change: { value: '3%', direction: 'down', good: 'down' }, trend: [48, 52, 45, 42, 40, 41, 39, 41] },
    ],
  },
  week: {
    label: 'This week',
    comparison: 'vs last week',
    hours: 24 * 7,
    readersByDevice: WEEK,
    stats: [
      readers(WEEK, { value: '12%', direction: 'up' }),
      { label: 'New subscribers', value: '318', change: { value: '4%', direction: 'down' }, trend: [52, 48, 61, 44, 39, 41, 33] },
      { label: 'Average read', value: '3.6 min', change: { value: '5%', direction: 'up' }, trend: [3.3, 3.4, 3.5, 3.4, 3.7, 3.9, 3.8] },
      { label: 'Bounce rate', value: '43%', change: { value: '2%', direction: 'up', good: 'down' }, trend: [41, 42, 41, 43, 44, 45, 44] },
    ],
  },
  month: {
    label: 'This month',
    comparison: 'vs last month',
    hours: 24 * 30,
    readersByDevice: MONTH,
    stats: [
      readers(MONTH, { value: '9%', direction: 'up' }),
      { label: 'New subscribers', value: '1,402', change: { value: '18%', direction: 'up' }, trend: [240, 270, 310, 280, 302] },
      { label: 'Average read', value: '3.5 min', change: { value: '0%', direction: 'flat' }, trend: [3.5, 3.4, 3.6, 3.5, 3.5] },
      { label: 'Bounce rate', value: '42%', change: { value: '4%', direction: 'down', good: 'down' }, trend: [46, 45, 44, 43, 42] },
    ],
  },
}

export const publishedWithin = (story: Story, period: Period) => NOW.getTime() - story.published.getTime() < period.hours * 3_600_000

export const storiesBySection = (stories: Story[]): ChartItem[] =>
  SECTIONS.map((section) => ({ label: section, value: stories.filter((story) => story.section === section).length }))
