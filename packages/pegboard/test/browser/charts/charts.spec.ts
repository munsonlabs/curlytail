import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h, ref } from 'vue'
import { BarChart, LineChart, Sparkline, type ChartItem, type ChartSeries } from '@/index'
import { mountInApp } from '../mount'

const DAYS: ChartItem[] = [
  { label: 'Mon', value: 120 },
  { label: 'Tue', value: 340 },
  { label: 'Wed', value: 210 },
  { label: 'Thu', value: 90 },
]
const CHANNELS: ChartSeries[] = [
  { key: 'search', label: 'Search' },
  { key: 'social', label: 'Social' },
  { key: 'email', label: 'Email' },
]
const QUARTERS: ChartItem[] = [
  { label: 'Q1', search: 40, social: 20, email: 10 },
  { label: 'Q2', search: 50, social: 30, email: 15 },
]

/** Draws `chart` in a box `width` px wide, which the test can change. */
async function inBox(chart: () => ReturnType<typeof h>, width = ref(480)) {
  await mountInApp(() => h('div', { style: { width: `${width.value}px` } }, [chart()]))
  return width
}

const tooltip = () => document.querySelector('.chart-tooltip')
/** Focus on the chart itself: Tab would start from wherever the spec before left focus, and WebKit skips what isn't a field. */
const focusPlot = () => document.querySelector<HTMLElement>('.chart-frame-plot')!.focus()
/**
 * Points at a bar, then reads what `seen` says: polled, it points again each time, as under load the chart can lay out
 * once more after it's first drawn and move the bar from under the pointer.
 */
async function pointAtBar<Seen>(index: number, seen: () => Seen): Promise<Seen> {
  await userEvent.hover(document.querySelectorAll('.bar-chart-hit')[index]!)
  return seen()
}
/** Moves the pointer off the chart, so where the spec before left it doesn't point at a category the keys then fight. */
const pointAway = () => userEvent.hover(document.querySelector('.away')!)
const announced = () => document.querySelector('[aria-live="polite"]')?.textContent?.trim()

describe('BarChart', () => {
  it('draws a bar for each value, and one for each series in each category', async () => {
    await inBox(() =>
      h('div', [h(BarChart, { label: 'Visits by day', items: DAYS }), h(BarChart, { label: 'By channel', items: QUARTERS, series: CHANNELS })]),
    )
    await expect.poll(() => document.querySelectorAll('.bar-chart-bar').length).toBe(DAYS.length + QUARTERS.length * CHANNELS.length)
  })

  it('stacks its series, each segment its own bar', async () => {
    await inBox(() => h(BarChart, { label: 'By channel', items: QUARTERS, series: CHANNELS, layout: 'stacked', orientation: 'horizontal' }))
    await expect.poll(() => document.querySelectorAll('.bar-chart-bar').length).toBe(6)
  })

  it('is an image named by its summary, with every value in a table for a screen reader', async () => {
    await inBox(() => h(BarChart, { label: 'Visits by day', items: DAYS }))
    await expect.element(page.getByRole('img', { name: 'Visits by day: a bar chart of 4 categories, from 90 to 340.' })).toBeInTheDocument()
    const table = page.getByRole('table', { name: 'Visits by day' })
    await expect.element(table).toBeInTheDocument()
    expect(table.element().querySelectorAll('tbody tr')).toHaveLength(4)
    expect(table.element().querySelector('tbody tr td')?.textContent).toBe('120')
  })

  it('shows a category’s values in a tooltip when it’s pointed at', async () => {
    await inBox(() => h(BarChart, { label: 'By channel', items: QUARTERS, series: CHANNELS }))
    await expect.poll(() => document.querySelectorAll('.bar-chart-hit').length).toBe(2)
    await expect.poll(() => pointAtBar(1, () => tooltip()?.textContent)).toContain('Q2')
    expect(tooltip()?.textContent).toContain('50')
    expect(tooltip()?.textContent).toContain('Email')
    expect(document.querySelector('.bar-chart-highlight')).not.toBeNull()
  })

  it('moves through its categories with the arrows once focused, saying each aloud', async () => {
    await inBox(() => h('div', [h('p', { class: 'away' }, 'Away'), h(BarChart, { label: 'Visits by day', items: DAYS })]))
    await expect.poll(() => document.querySelectorAll('.bar-chart-bar').length).toBe(4)
    await pointAway()
    focusPlot()
    await userEvent.keyboard('{Home}')
    await expect.poll(() => tooltip()?.textContent).toContain('Mon')
    await userEvent.keyboard('{ArrowRight}')
    await expect.poll(() => tooltip()?.textContent).toContain('Tue')
    expect(announced()).toBe('Tue: 340')
    await userEvent.keyboard('{End}')
    await expect.poll(() => tooltip()?.textContent).toContain('Thu')
    await userEvent.keyboard('{Escape}')
    await expect.poll(tooltip).toBeNull()
  })

  it('soft, draws the largest category solid and the rest as tints with a solid end, the one pointed at solid too', async () => {
    await inBox(() => h('div', [h('p', { class: 'away' }, 'Away'), h(BarChart, { label: 'Visits by day', items: DAYS, tone: 'soft' })]))
    await userEvent.hover(document.querySelector('.away')!)
    const tones = () => [...document.querySelectorAll('.bar-chart-bar')].map((bar) => bar.getAttribute('data-tone'))
    await expect.poll(tones).toEqual(['soft', 'solid', 'soft', 'soft'])
    expect(document.querySelectorAll('.bar-chart-cap')).toHaveLength(3)
    await expect.poll(() => pointAtBar(3, tones)).toEqual(['soft', 'solid', 'soft', 'solid'])
  })

  it('soft, draws the category it’s told to solid, or none', async () => {
    await inBox(() =>
      h('div', [
        h('p', { class: 'away' }, 'Away'),
        h(BarChart, { label: 'First', items: DAYS, tone: 'soft', highlight: 0 }),
        h(BarChart, { label: 'None', items: DAYS, tone: 'soft', highlight: 'none' }),
      ]),
    )
    await userEvent.hover(document.querySelector('.away')!)
    await expect.poll(() => document.querySelectorAll('.bar-chart-bar[data-tone="solid"]').length).toBe(1)
    expect(document.querySelector('.bar-chart-bar[data-tone="solid"]')).toBe(document.querySelector('.bar-chart-bar'))
  })

  it('has a legend for several series, and none for one', async () => {
    await inBox(() =>
      h('div', [h(BarChart, { label: 'Visits', items: DAYS }), h(BarChart, { label: 'By channel', items: QUARTERS, series: CHANNELS })]),
    )
    const legends = page.getByRole('list', { name: 'Legend' })
    await expect.element(legends).toBeInTheDocument()
    expect(document.querySelectorAll('.chart-legend')).toHaveLength(1)
    expect([...document.querySelectorAll('.chart-legend-label')].map((label) => label.textContent)).toEqual(['Search', 'Social', 'Email'])
  })

  it('counts in whole numbers on its axis when every value is one', async () => {
    const few = [
      { label: 'News', value: 2 },
      { label: 'Sport', value: 1 },
    ]
    await inBox(() => h(BarChart, { label: 'Stories by section', items: few, orientation: 'horizontal' }))
    const ticks = () => [...document.querySelectorAll('.bar-chart-tick')].map((tick) => tick.textContent?.trim())
    await expect.poll(ticks).toEqual(['0', '1', '2'])
  })

  it('draws itself again when its box changes size', async () => {
    const width = await inBox(() => h(BarChart, { label: 'Visits by day', items: DAYS }))
    const svg = () => document.querySelector('.bar-chart-svg')
    await expect.poll(() => svg()?.getAttribute('width')).toBe('480')
    width.value = 300
    await expect.poll(() => svg()?.getAttribute('width')).toBe('300')
  })

  it('says it’s loading, or that there’s nothing, instead of drawing', async () => {
    await inBox(() =>
      h('div', [h(BarChart, { label: 'Visits', loading: true }), h(BarChart, { label: 'Visits', items: [], empty: 'No visits yet.' })]),
    )
    await expect.element(page.getByText('No visits yet.')).toBeVisible()
    expect(document.querySelector('[aria-busy="true"]')).not.toBeNull()
    expect(document.querySelector('.bar-chart-svg')).toBeNull()
    expect(page.getByRole('img').elements()).toHaveLength(0)
  })
})

describe('LineChart', () => {
  const DEVICES: ChartSeries[] = [
    { key: 'phone', label: 'Phone' },
    { key: 'desktop', label: 'Desktop' },
  ]
  const MONTHS: ChartItem[] = ['Jan', 'Feb', 'Mar', 'Apr'].map((label, index) => ({
    label,
    phone: [5, 8, 6, 9][index],
    desktop: [4, 4, 5, 3][index],
  }))

  it('draws a line for each series, and a dot for a point standing alone', async () => {
    const items = [5, null, 7, 8].map((value, index) => ({ label: `${index}`, value }))
    await inBox(() =>
      h('div', [h(LineChart, { label: 'Devices', items: MONTHS, series: DEVICES, area: true }), h(LineChart, { label: 'Orders', items })]),
    )
    await expect.poll(() => document.querySelectorAll('.line-chart-line').length).toBe(3)
    expect(document.querySelectorAll('.line-chart-area')).toHaveLength(2)
    expect(document.querySelectorAll('.line-chart-dot')).toHaveLength(1)
  })

  it('follows the pointer with a crosshair and every series’ value there', async () => {
    await inBox(() => h(LineChart, { label: 'Devices', items: MONTHS, series: DEVICES }))
    await expect.poll(() => document.querySelector('.line-chart-svg')).not.toBeNull()
    const svg = document.querySelector('.line-chart-svg')!
    const box = svg.getBoundingClientRect()
    await userEvent.hover(svg, { position: { x: box.width - 10, y: box.height / 2 } })
    await expect.poll(() => tooltip()?.textContent).toContain('Apr')
    expect(tooltip()?.textContent).toContain('9')
    expect(tooltip()?.textContent).toContain('Desktop')
    expect(document.querySelector('.line-chart-crosshair')).not.toBeNull()
    expect(document.querySelectorAll('.line-chart-dot')).toHaveLength(2)
  })

  it('moves along its points with the arrows, and has a legend and a summary', async () => {
    await inBox(() => h('div', [h('p', { class: 'away' }, 'Away'), h(LineChart, { label: 'Devices', items: MONTHS, series: DEVICES })]))
    await expect
      .element(page.getByRole('img', { name: 'Devices: a line chart of 4 points, from 3 to 9. Series: Phone, Desktop.' }))
      .toBeInTheDocument()
    await expect.element(page.getByRole('list', { name: 'Legend' })).toBeInTheDocument()
    await pointAway()
    focusPlot()
    await userEvent.keyboard('{ArrowRight}{ArrowRight}')
    await expect.poll(() => tooltip()?.textContent).toContain('Mar')
    expect(announced()).toBe('Mar: Phone 6, Desktop 5')
    await userEvent.keyboard('{ArrowLeft}')
    await expect.poll(() => tooltip()?.textContent).toContain('Feb')
  })

  it('spaces numbers across by their value', async () => {
    const items = [0, 10, 100].map((label) => ({ label, value: label }))
    await inBox(() => h(LineChart, { label: 'Load', items }))
    await expect.poll(() => document.querySelector('.line-chart-line')?.getAttribute('d')).toBeTruthy()
    const xs = document
      .querySelector('.line-chart-line')!
      .getAttribute('d')!
      .match(/[ML]([\d.]+),/g)!
      .map((step) => Number.parseFloat(step.slice(1)))
    expect((xs[1] - xs[0]) / (xs[2] - xs[0])).toBeCloseTo(0.1, 2)
  })
})

describe('Sparkline', () => {
  it('is left out for a screen reader unless it’s labelled, then says its first and last values', async () => {
    await inBox(() =>
      h('div', [h(Sparkline, { values: [3, 5, 4] }), h(Sparkline, { values: [3, 5, 4, 8], label: 'Visits', dot: true, variant: 'area' })]),
    )
    await expect.element(page.getByRole('img', { name: 'Visits: from 3 to 8.' })).toBeInTheDocument()
    expect(page.getByRole('img').elements()).toHaveLength(1)
    await expect.poll(() => document.querySelectorAll('.sparkline-line').length).toBe(2)
    expect(document.querySelectorAll('.sparkline-area')).toHaveLength(1)
    expect(document.querySelectorAll('.sparkline-dot')).toHaveLength(1)
  })

  it('fills its box, drawn again as that changes', async () => {
    const width = await inBox(() => h(Sparkline, { values: [1, 2, 3] }), ref(200))
    const svg = () => document.querySelector('.sparkline-svg')
    await expect.poll(() => svg()?.getAttribute('width')).toBe('200')
    width.value = 120
    await expect.poll(() => svg()?.getAttribute('width')).toBe('120')
  })
})

describe('every chart', () => {
  it('draws at its size as soon as it’s mounted, not once a busy browser gets round to saying what that is', async () => {
    const Observer = window.ResizeObserver
    window.ResizeObserver = class extends Observer {
      constructor(callback: ResizeObserverCallback) {
        super((entries, observer) => setTimeout(() => callback(entries, observer), 5000))
      }
    }
    try {
      await inBox(() =>
        h('div', [
          h(BarChart, { label: 'Visits by day', items: DAYS }),
          h(LineChart, { label: 'Visits by day', items: DAYS }),
          h(Sparkline, { values: [3, 5, 4] }),
        ]),
      )
      await expect.poll(() => document.querySelectorAll('.bar-chart-bar').length).toBe(DAYS.length)
      expect(document.querySelectorAll('.line-chart-line')).toHaveLength(1)
      expect(document.querySelector('.sparkline-svg')?.getAttribute('width')).toBe('480')
    } finally {
      window.ResizeObserver = Observer
    }
  })
})
