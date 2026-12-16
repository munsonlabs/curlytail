import { mount } from '@vue/test-utils'
import { defineComponent, nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { useLayouts } from '@curlytail/editor'

const settle = async () => {
  await vi.runAllTimersAsync()
  await nextTick()
}

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('a library’s layouts', () => {
  it('starts layouts it never had from the seed, and keeps an emptied list empty', async () => {
    const never = { layouts: vi.fn(async () => null), saveLayouts: vi.fn(async () => ({ revision: 1 })) }
    const emptied = { layouts: vi.fn(async () => []), saveLayouts: vi.fn(async () => ({ revision: 1 })) }
    let started!: ReturnType<typeof useLayouts>
    let kept!: ReturnType<typeof useLayouts>
    mount(defineComponent(() => ((started = useLayouts(never, 'sport', { seed: [{ id: 'front' }] })), () => null)))
    mount(defineComponent(() => ((kept = useLayouts(emptied, 'sport', { seed: [{ id: 'front' }] })), () => null)))
    await settle()
    expect([started.layouts.value, kept.layouts.value]).toEqual([[{ id: 'front' }], []])
    expect(never.saveLayouts).toHaveBeenCalledWith('sport', [{ id: 'front' }])
    expect(emptied.saveLayouts).not.toHaveBeenCalled()
  })
})
