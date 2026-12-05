import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { effectScope } from 'vue'
import { useConfirmTwice } from '@/composables/useConfirmTwice'

/** Runs a composable as a component's setup would, so what it watches and cleans up works. */
const inScope = <Result>(setup: () => Result) => effectScope().run(setup)!

describe('useConfirmTwice', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('asks on the first go, acts on the second', () => {
    const act = vi.fn(() => 'done')
    const confirm = inScope(() => useConfirmTwice(act))
    expect(confirm.ask()).toBeUndefined()
    expect(confirm.asking.value).toBe(true)
    expect(confirm.ask()).toBe('done')
    expect([confirm.asking.value, act.mock.calls.length]).toEqual([false, 1])
  })

  it('stops asking when it’s left alone', () => {
    const confirm = inScope(() => useConfirmTwice(() => {}, { wait: 1000 }))
    confirm.ask()
    vi.advanceTimersByTime(1000)
    expect(confirm.asking.value).toBe(false)
  })
})
