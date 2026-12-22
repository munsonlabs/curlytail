import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { useHistory } from '@/features/json/scripts/useHistory'

afterEach(() => vi.useRealTimers())

describe('useHistory', () => {
  it('undoes and redoes in order, and a new change clears what could be redone', () => {
    const history = useHistory()
    history.record({ v: 1 })
    history.record({ v: 2 })
    expect(history.undo({ v: 3 })).toEqual({ v: 2 })
    expect(history.undo({ v: 2 })).toEqual({ v: 1 })
    expect(history.undo({ v: 1 })).toBeUndefined()
    expect(history.redo({ v: 1 })).toEqual({ v: 2 })
    history.record({ v: 2 })
    expect(history.canRedo.value).toBe(false)
  })

  it('records a burst of typing once, until it settles', () => {
    vi.useFakeTimers()
    const history = useHistory({ settle: 800 })
    history.record({ v: 'a' }, { burst: true })
    vi.advanceTimersByTime(300)
    history.record({ v: 'ab' }, { burst: true })
    vi.advanceTimersByTime(300)
    history.record({ v: 'abc' }, { burst: true })
    expect(history.undo({ v: 'abcd' })).toEqual({ v: 'a' })
    expect(history.canUndo.value).toBe(false)
    vi.advanceTimersByTime(1000)
    history.record({ v: 'x' }, { burst: true })
    expect(history.canUndo.value).toBe(true)
  })

  it('keeps no more than its limit', () => {
    const history = useHistory({ limit: 2 })
    for (const v of [1, 2, 3]) history.record({ v })
    expect(history.undo({ v: 4 })).toEqual({ v: 3 })
    expect(history.undo({ v: 3 })).toEqual({ v: 2 })
    expect(history.undo({ v: 2 })).toBeUndefined()
  })

  it('keeps a copy, so a later change to the value is not undone into', () => {
    const history = useHistory()
    const value = { v: 1 }
    history.record(value)
    value.v = 99
    expect(history.undo({ v: 2 })).toEqual({ v: 1 })
  })
})
