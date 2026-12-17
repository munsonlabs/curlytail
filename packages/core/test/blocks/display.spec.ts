import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { Widget, createKit } from '@curlytail/core'
import type { TreeNode } from '@curlytail/core'

const draw = (root: TreeNode) => mount(Widget, { props: { kit: createKit(), definition: { version: 2, id: 'test', root } } })
const block = (type: string, props: Record<string, unknown> = {}) => draw({ id: 'it', type, props })

describe('the Avatar block', () => {
  it('draws a picture, lazily, named for who it is', () => {
    const avatar = block('Avatar', { src: 'https://example.com/ada.jpg', name: 'Ada Lovelace' })
    expect(avatar.get('.w-avatar').attributes()).toMatchObject({ role: 'img', 'aria-label': 'Ada Lovelace' })
    expect(avatar.get('img').attributes()).toMatchObject({ src: 'https://example.com/ada.jpg', loading: 'lazy' })
  })

  it('draws the first two initials without a picture, and nothing with neither', () => {
    expect(block('Avatar', { name: 'ada king lovelace' }).get('.w-avatar').text()).toBe('AK')
    expect(block('Avatar').find('.w-avatar').exists()).toBe(false)
  })

  it('never loads a picture from an address that could run code', () => {
    expect(block('Avatar', { src: 'javascript:alert(1)', name: 'Ada' }).find('img').exists()).toBe(false)
  })

  it('is small, medium or large, medium for anything else', () => {
    expect(block('Avatar', { name: 'Ada', size: 'lg' }).get('.w-avatar').classes()).toContain('is-lg')
    expect(block('Avatar', { name: 'Ada', size: 'huge' }).get('.w-avatar').classes()).toContain('is-md')
  })
})

describe('the Badge block', () => {
  it('draws its words in its tone, accent for one it hasn’t got', () => {
    expect(block('Badge', { text: 'Live', tone: 'alert' }).get('.w-badge').classes()).toContain('is-alert')
    expect(block('Badge', { text: 'Live', tone: 'loud' }).get('.w-badge').classes()).toContain('is-accent')
    expect(block('Badge', { text: 3 }).text()).toBe('3')
  })

  it('draws nothing with no words', () => {
    expect(block('Badge', { text: '' }).find('.w-badge').exists()).toBe(false)
  })
})

describe('the Rating block', () => {
  const stars = (props: Record<string, unknown>) =>
    block('Rating', props)
      .findAll('.w-rating-star')
      .map((star) => star.attributes('style'))

  it('fills its stars to the value, a half star half filled', () => {
    expect(stars({ value: 3.5 })).toEqual([
      '--curlytail-fill: 100%;',
      '--curlytail-fill: 100%;',
      '--curlytail-fill: 100%;',
      '--curlytail-fill: 50%;',
      '--curlytail-fill: 0%;',
    ])
    expect(block('Rating', { value: 3.5 }).get('.w-rating').attributes('aria-label')).toBe('3.5 out of 5')
  })

  it('keeps a value outside its range within it', () => {
    expect(block('Rating', { value: 9, max: 3 }).get('.w-rating').attributes('aria-label')).toBe('3 out of 3')
    expect(block('Rating', { value: -2 }).get('.w-rating').attributes('aria-label')).toBe('0 out of 5')
    expect(stars({ value: 9, max: 3 })).toHaveLength(3)
  })

  it('draws ten stars at most, however many its max asks for', () => {
    expect(stars({ value: 4, max: 50_000 })).toHaveLength(10)
  })

  it('shows the number beside the stars when asked', () => {
    expect(block('Rating', { value: 4.25, showValue: true }).get('.w-rating-value').text()).toBe('4.3')
  })
})

describe('the Progress block', () => {
  const bar = (props: Record<string, unknown>) => block('Progress', props).get('.w-progress-bar').attributes('style')

  it('fills its bar to the value’s share of the most', () => {
    expect(bar({ value: 30 })).toContain('width: 30%')
    expect(bar({ value: 3, max: 4 })).toContain('width: 75%')
  })

  it('keeps a value outside its range within it, and a most that isn’t above nothing at 100', () => {
    expect(bar({ value: 140 })).toContain('width: 100%')
    expect(bar({ value: -5 })).toContain('width: 0%')
    expect(bar({ value: 50, max: 0 })).toContain('width: 50%')
  })

  it('is a progress bar a screen reader can read, labelled when it has one', () => {
    const progress = block('Progress', { value: 2, max: 8, label: 'Read' })
    expect(progress.get('[role="progressbar"]').attributes()).toMatchObject({ 'aria-valuenow': '2', 'aria-valuemax': '8', 'aria-label': 'Read' })
    expect(progress.get('.w-progress-label').text()).toBe('Read')
  })
})

describe('the Time block', () => {
  const now = new Date('2026-03-10T12:00:00Z')
  beforeEach(() => vi.useFakeTimers({ now, toFake: ['Date'] }))
  afterEach(() => vi.useRealTimers())

  const drawn = (props: Record<string, unknown>) => block('Time', { timeZone: 'UTC', ...props }).find('time')
  const ago = (ms: number) => new Date(now.getTime() - ms).toISOString()

  it('draws how long ago a date was, within a week, in the reader’s words', () => {
    expect(drawn({ value: ago(30_000) }).text()).toBe(new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' }).format(0, 'second'))
    expect(drawn({ value: ago(3 * 3_600_000) }).text()).toBe(new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' }).format(-3, 'hour'))
    expect(drawn({ value: ago(2 * 86_400_000) }).text()).toBe(new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' }).format(-2, 'day'))
  })

  it('draws an older date, or one to come, as the date', () => {
    const date = (value: string) => new Intl.DateTimeFormat(undefined, { timeZone: 'UTC', dateStyle: 'medium' }).format(new Date(value))
    expect(drawn({ value: '2026-01-01T09:00:00Z' }).text()).toBe(date('2026-01-01T09:00:00Z'))
    expect(drawn({ value: '2026-04-01T09:00:00Z' }).text()).toBe(date('2026-04-01T09:00:00Z'))
  })

  it('draws a date in the format asked, in its time zone', () => {
    const value = '2026-03-09T23:30:00Z'
    const time = new Intl.DateTimeFormat(undefined, { timeZone: 'Asia/Tokyo', timeStyle: 'short' }).format(new Date(value))
    expect(drawn({ value, format: 'time', timeZone: 'Asia/Tokyo' }).text()).toBe(time)
    expect(drawn({ value, format: 'day', timeZone: 'Asia/Tokyo' }).text()).toBe(
      new Intl.DateTimeFormat(undefined, { timeZone: 'Asia/Tokyo', day: 'numeric' }).format(new Date(value)),
    )
  })

  it('draws compact as now, hours the same day, else its day and month', () => {
    expect(drawn({ value: ago(10 * 60_000), format: 'compact' }).text()).toBe('now')
    expect(drawn({ value: ago(5 * 3_600_000), format: 'compact' }).text()).toBe('5h')
    expect(drawn({ value: '2026-02-28T10:00:00Z', format: 'compact' }).text()).toBe('28.02')
  })

  it('marks the moment it draws, with what goes before and after it', () => {
    const time = drawn({ value: '2026-01-01T09:00:00Z', format: 'date', prefix: 'Published ', suffix: '.' })
    expect(time.attributes('datetime')).toBe('2026-01-01T09:00:00.000Z')
    expect(time.text()).toMatch(/^Published .+\.$/)
    expect(time.classes()).toEqual(expect.arrayContaining(['w-text', 'w-time', 'is-caption']))
  })

  it('draws nothing for a value that isn’t a date, and the reader’s own zone for one that isn’t a zone', () => {
    expect(drawn({ value: 'not a date' }).exists()).toBe(false)
    expect(drawn({ value: '' }).exists()).toBe(false)
    expect(drawn({ value: ago(3 * 3_600_000), timeZone: 'Mars/Olympus' }).exists()).toBe(true)
  })

  it('reads a number as milliseconds since 1970', () => {
    expect(drawn({ value: now.getTime() - 60 * 60_000 * 2, format: 'compact' }).text()).toBe('2h')
  })
})
