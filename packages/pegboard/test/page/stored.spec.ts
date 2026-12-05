import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { useStored } from '@/composables/useStored'

afterEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})

describe('useStored', () => {
  it('starts from the fallback, and writes nothing until it changes', () => {
    const mode = useStored('test:mode', { open: false })
    expect(mode.value).toEqual({ open: false })
    expect(localStorage.getItem('test:mode')).toBeNull()
  })

  it('keeps each change as JSON at once, so the next one made reads it', () => {
    const sizes = useStored<number[] | null>('test:sizes', null)
    sizes.value = [30, 70]
    expect(localStorage.getItem('test:sizes')).toBe('[30,70]')
    expect(useStored('test:sizes', null).value).toEqual([30, 70])
  })

  it('keeps a change deep inside it', () => {
    const open = useStored<Record<string, boolean>>('test:open', {})
    open.value.layers = true
    expect(JSON.parse(localStorage.getItem('test:open')!)).toEqual({ layers: true })
  })

  it('removes what it kept when set to null', () => {
    localStorage.setItem('test:gone', '[1]')
    const gone = useStored<number[] | null>('test:gone', null)
    gone.value = null
    expect(localStorage.getItem('test:gone')).toBeNull()
  })

  it('starts from the fallback when what was kept is not JSON', () => {
    localStorage.setItem('test:broken', '{not json')
    expect(useStored('test:broken', 4).value).toBe(4)
  })

  it('lives for this visit only when storage is blocked, and says nothing', () => {
    const quiet = vi.spyOn(console, 'error')
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    const width = useStored('test:blocked', 20)
    width.value = 30
    expect(width.value).toBe(30)
    expect(quiet).not.toHaveBeenCalled()
  })
})
