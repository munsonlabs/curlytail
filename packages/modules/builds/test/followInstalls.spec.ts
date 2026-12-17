import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { followInstalls } from '../src/studio/followInstalls'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

function following(installed: Record<string, string | undefined>, loaded: { address: string; version?: string }[], canReload = () => true) {
  const reload = vi.fn()
  const stop = followInstalls({ loaded: () => loaded, versionAt: async (address) => installed[address], canReload, reload, every: 1000 })
  return { reload, stop }
}

describe('following what’s installed', () => {
  it('reloads the page once, when an address it loaded has another version installed', async () => {
    const installed: Record<string, string | undefined> = { 'https://app.example.com': 'a1' }
    const { reload } = following(installed, [{ address: 'https://app.example.com', version: 'a1' }])
    await vi.advanceTimersByTimeAsync(3000)
    expect(reload).not.toHaveBeenCalled()
    installed['https://app.example.com'] = 'b2'
    await vi.advanceTimersByTimeAsync(5000)
    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('waits while reloading would lose something', async () => {
    let held = true
    const { reload } = following({ 'https://app.example.com': 'b2' }, [{ address: 'https://app.example.com', version: 'a1' }], () => !held)
    await vi.advanceTimersByTimeAsync(3000)
    expect(reload).not.toHaveBeenCalled()
    held = false
    await vi.advanceTimersByTimeAsync(1000)
    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('reloads onto an app that hadn’t loaded once one is installed, not over one still the same', async () => {
    const installed: Record<string, string | undefined> = { 'https://down.example.com': undefined, 'https://broken.example.com': 'a1' }
    const { reload } = following(installed, [{ address: 'https://down.example.com' }, { address: 'https://broken.example.com' }])
    await vi.advanceTimersByTimeAsync(3000)
    expect(reload).not.toHaveBeenCalled()
    installed['https://down.example.com'] = 'a1'
    await vi.advanceTimersByTimeAsync(1000)
    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('asks an install nothing more while it’s still answering', async () => {
    let answer = (_version: string) => {}
    const versionAt = vi.fn(() => new Promise<string>((resolve) => (answer = resolve)))
    const reload = vi.fn()
    followInstalls({ loaded: () => [{ address: 'https://slow.example.com', version: 'a1' }], versionAt, canReload: () => true, reload, every: 1000 })
    await vi.advanceTimersByTimeAsync(5000)
    expect(versionAt).toHaveBeenCalledTimes(1)
    answer('b2')
    await vi.advanceTimersByTimeAsync(0)
    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('stops when it’s told to', async () => {
    const { reload, stop } = following({ 'https://app.example.com': 'b2' }, [{ address: 'https://app.example.com', version: 'a1' }])
    stop()
    await vi.advanceTimersByTimeAsync(3000)
    expect(reload).not.toHaveBeenCalled()
  })
})
