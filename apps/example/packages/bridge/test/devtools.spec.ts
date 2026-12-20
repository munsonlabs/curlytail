import { describe, expect, it, vi } from 'vite-plus/test'
import { mountDevtools } from '../src/development/devtools'
import { mockNative } from '../src/development/mockNative'
import { nativeBridge } from '../src/native'

describe('the development panel', () => {
  it('makes the reader a subscriber, as the native side would tell the page, and remembers it', async () => {
    const native = mockNative()
    const bridge = nativeBridge(native)
    mountDevtools(native)
    const panel = document.querySelector('example-devtools')!.shadowRoot!
    const subscriber = panel.querySelector<HTMLInputElement>('input[name="subscriber"]')!
    subscriber.checked = true
    subscriber.dispatchEvent(new Event('change'))
    await vi.waitFor(() => expect(bridge.subscriber).toBe(true))
    expect(localStorage.getItem('example-devtools-subscriber')).toBe('true')
  })
})
