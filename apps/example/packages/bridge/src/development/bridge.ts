import { nativeBridge } from '../native'
import type { Bridge, Story } from '../types'
import { mockNative, type MockOptions } from './mockNative'

export interface DevelopmentOptions extends Omit<MockOptions, 'heard'> {
  stories?: Story[]
  open?: (id: string) => void
  track?: (name: string, detail?: Record<string, unknown>) => void
}

// The app without its native side: a pretend one in its place, opening and tracking whatever the page gives.
export function developmentBridge({ open = () => {}, track = () => {}, ...options }: DevelopmentOptions = {}): Bridge {
  return nativeBridge(
    mockNative({
      ...options,
      heard(message) {
        if (message.type === 'open') open(message.id)
        if (message.type === 'track') {
          const { type: _, name, ...detail } = message
          track(name, detail)
        }
      },
    }),
  )
}
