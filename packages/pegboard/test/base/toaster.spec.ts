import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { useToaster } from '@/composables/useToaster'

afterEach(() => {
  useToaster().clear()
  useToaster().limit.value = 5
})

describe('useToaster', () => {
  it('adds a toast, open, with an id, and the same id again replaces it', () => {
    const toaster = useToaster()
    const saved = toaster.add({ title: 'Saved' })
    expect(saved).toMatchObject({ title: 'Saved', open: true })
    toaster.add({ id: saved.id, title: 'Saved again' })
    expect(toaster.toasts.value.map((toast) => toast.title)).toEqual(['Saved again'])
  })

  it('keeps no more than its toaster shows, the oldest going first', () => {
    const toaster = useToaster()
    toaster.limit.value = 2
    for (const title of ['One', 'Two', 'Three']) toaster.add({ title })
    expect(toaster.toasts.value.map((toast) => toast.title)).toEqual(['Two', 'Three'])
  })

  it('closes one it removes, then takes it off once it’s slid away', () => {
    vi.useFakeTimers()
    const toaster = useToaster()
    const { id } = toaster.add({ title: 'Copied' })
    toaster.remove(id)
    expect(toaster.toasts.value[0].open).toBe(false)
    vi.runAllTimers()
    expect(toaster.toasts.value).toEqual([])
    vi.useRealTimers()
  })

  it('updates one in place', () => {
    const toaster = useToaster()
    const { id } = toaster.add({ title: 'Saving' })
    toaster.update(id, { title: 'Saved', color: 'success' })
    expect(toaster.toasts.value[0]).toMatchObject({ id, title: 'Saved', color: 'success' })
  })
})
