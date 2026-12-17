import { describe, expect, it, vi } from 'vite-plus/test'
import { effectScope, nextTick, ref } from 'vue'
import { formatBytes } from '@/utils/formatBytes'
import { formatDuration } from '@/utils/formatDuration'
import { useElapsed } from '@/composables/useElapsed'
import { formatWhen } from '@/utils/formatWhen'

describe('formatWhen', () => {
  it('says when, in the reader’s locale, as a moment, a day or a time, and nothing for no date', () => {
    const when = '2026-11-27T16:52:08Z'
    expect(formatWhen(when)).toBe(new Date(when).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }))
    expect(formatWhen(when, 'day')).toBe(new Date(when).toLocaleString(undefined, { day: 'numeric', month: 'long' }))
    expect(formatWhen(undefined)).toBe('')
  })
})

describe('formatDuration and useElapsed', () => {
  it('counts seconds, then minutes, then hours', () => {
    expect([45_000, 65_000, 3_725_000, -5].map(formatDuration)).toEqual(['45s', '1m 05s', '1h 02m', '0s'])
  })

  it('ticks while running, and stops at until', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(10_000)
    const until = ref<number>()
    const scope = effectScope()
    const { elapsed, text } = scope.run(() => useElapsed(4_000, { until }))!
    expect(text.value).toBe('6s')
    vi.advanceTimersByTime(2_000)
    expect(elapsed.value).toBe(8_000)
    until.value = 5_000
    expect(text.value).toBe('1s')
    scope.stop()
    vi.useRealTimers()
  })

  it('stands still while it isn’t running, and ticks again once it is', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(10_000)
    const running = ref(false)
    const scope = effectScope()
    const { elapsed } = scope.run(() => useElapsed(4_000, { running }))!
    vi.advanceTimersByTime(3_000)
    expect(elapsed.value).toBe(6_000)
    running.value = true
    await nextTick()
    expect(elapsed.value).toBe(9_000)
    vi.advanceTimersByTime(1_000)
    expect(elapsed.value).toBe(10_000)
    scope.stop()
    expect(vi.getTimerCount()).toBe(0)
    vi.useRealTimers()
  })
})

describe('formatBytes', () => {
  it('counts bytes, then kilobytes, megabytes and gigabytes, to a tenth', () => {
    expect([912, 2970, 1.4 * 1024 * 1024, 3 * 1024 ** 3, -1].map(formatBytes)).toEqual(['912 B', '2.9 KB', '1.4 MB', '3.0 GB', '0 B'])
  })
})
