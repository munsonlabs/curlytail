import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { effectScope, nextTick, reactive } from 'vue'
import { pageHeld } from '@/utils/pageHold'
import { useSynced } from '@/composables/useSynced'
import type { SyncedOptions } from '@/types/feedback'

interface Page {
  widgets: { id: string; props: { title: string } }[]
}

const settle = async () => {
  await vi.runAllTimersAsync()
  await nextTick()
}
const synced = <Value>(options: SyncedOptions<Value>) => effectScope().run(() => useSynced({ delay: 100, ...options }))!

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('useSynced', () => {
  it('loads the value, and saves a moment after it changes, holding the page until then', async () => {
    const save = vi.fn().mockResolvedValue(undefined)
    const state = synced<string[]>({ load: async () => ['home'], save })
    await settle()
    expect([state.loaded.value, state.value.value, save.mock.calls.length]).toEqual([true, ['home'], 0])

    state.value.value = ['home', 'news']
    await nextTick()
    expect(pageHeld.value).toBe(true)
    await settle()
    expect(save).toHaveBeenCalledWith(['home', 'news'])
    expect(pageHeld.value).toBe(false)
  })

  it('saves a change saved at once only the once, though the watcher hears of it after', async () => {
    const save = vi.fn().mockResolvedValue(undefined)
    const state = synced<string[]>({ load: async () => ['home'], save })
    await settle()
    state.value.value = ['home', 'news']
    await state.save()
    await settle()
    expect(save.mock.calls).toEqual([[['home', 'news']]])
    expect(pageHeld.value).toBe(false)
  })

  it('saves the first change to a value loaded as it starts, held until then', async () => {
    const save = vi.fn().mockResolvedValue(undefined)
    const state = synced<string>({ load: async () => '', save, empty: '' })
    await settle()
    state.value.value = 'a'
    await nextTick()
    expect(pageHeld.value).toBe(true)
    await settle()
    expect(save.mock.calls).toEqual([['a']])
  })

  it('starts one the server hasn’t got from a copy of the seed, saved at once', async () => {
    const seed = ['start']
    const save = vi.fn().mockResolvedValue(undefined)
    const state = synced<string[] | null>({ load: async () => null, save, seed, fresh: (got) => got === null })
    await settle()
    expect(state.value.value).toEqual(['start'])
    expect(state.value.value).not.toBe(seed)
    expect(save).toHaveBeenCalledTimes(1)
  })

  it('copies a seed Vue has made reactive, inside and out', async () => {
    const seed = reactive({ widgets: [{ id: 'card', props: reactive({ title: 'Hello' }) }] })
    const state = synced<Page | null>({ load: async () => null, save: vi.fn().mockResolvedValue(undefined), seed, fresh: (got) => got === null })
    await settle()
    expect(state.value.value).toEqual({ widgets: [{ id: 'card', props: { title: 'Hello' } }] })
    expect(state.value.value!.widgets).not.toBe(seed.widgets)
  })

  it('says what failed to save, and stops saving once someone else has saved since', async () => {
    const save = vi.fn().mockRejectedValueOnce(Object.assign(new Error('Changed elsewhere'), { status: 409 }))
    const state = synced<string[]>({ load: async () => [], save })
    await settle()
    state.value.value = ['mine']
    await settle()
    expect([state.saveError.value, state.conflict.value]).toEqual(['Changed elsewhere', true])
    state.value.value = ['mine', 'more']
    await settle()
    expect(save).toHaveBeenCalledTimes(1)
  })

  it('saves one change at a time, so a slow save never makes the next one look like someone else’s', async () => {
    let revision = 0
    const save = vi.fn(async () => {
      const carried = revision
      await new Promise((answer) => setTimeout(answer, 1000))
      if (carried !== revision) throw Object.assign(new Error('Changed elsewhere'), { status: 409 })
      revision++
    })
    const state = synced<string[]>({ load: async () => [], save })
    await settle()
    state.value.value = ['first']
    await vi.advanceTimersByTimeAsync(200)
    state.value.value = ['first', 'second']
    await settle()
    expect(save.mock.calls).toEqual([[['first']], [['first', 'second']]])
    expect([state.conflict.value, state.saveError.value]).toEqual([false, ''])
  })

  it('says what an asked-for save failed with, as it does a waiting change’s, and answers that it didn’t save', async () => {
    const save = vi.fn().mockRejectedValue(Object.assign(new Error('Changed elsewhere'), { status: 409 }))
    const state = synced<string[]>({ load: async () => [], save })
    await settle()
    state.value.value = ['mine']
    expect(await state.save()).toBe(false)
    expect([state.saveError.value, state.conflict.value]).toEqual(['Changed elsewhere', true])
  })

  it('tries a failed save again when asked, rather than waiting for the next change', async () => {
    const save = vi
      .fn()
      .mockRejectedValueOnce(Object.assign(new Error('The network went away'), { status: 503 }))
      .mockResolvedValue(undefined)
    const state = synced<string[]>({ load: async () => [], save })
    await settle()
    state.value.value = ['mine']
    await settle()
    expect(state.saveError.value).toBe('The network went away')
    await state.retry()
    expect(save).toHaveBeenLastCalledWith(['mine'])
    expect(state.saveError.value).toBe('')
  })

  it('saves a change still waiting when what made it goes, or the page is hidden', async () => {
    const save = vi.fn().mockResolvedValue(undefined)
    const scope = effectScope()
    const state = scope.run(() => useSynced<string[]>({ load: async () => [], save, delay: 100 }))!
    await settle()
    state.value.value = ['left']
    await nextTick()
    scope.stop()
    expect(save).toHaveBeenCalledWith(['left'])

    const hidden = synced<string[]>({ load: async () => [], save })
    await settle()
    hidden.value.value = ['hidden']
    await nextTick()
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden')
    document.dispatchEvent(new Event('visibilitychange'))
    expect(save).toHaveBeenLastCalledWith(['hidden'])
    vi.restoreAllMocks()
  })

  it('says when it couldn’t load, and when there was nothing to load', async () => {
    const state = synced<string[]>({ load: async () => Promise.reject(Object.assign(new Error('Not found'), { status: 404 })), save: vi.fn() })
    await settle()
    expect([state.error.value, state.missing.value, state.loaded.value]).toEqual(['Not found', true, false])
  })
})
