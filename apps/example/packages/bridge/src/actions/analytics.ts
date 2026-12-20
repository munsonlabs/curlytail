import type { Send } from './send'

export function analyticsActions(send: Send) {
  return {
    track: (name: string, detail: Record<string, unknown> = {}) => void send({ type: 'track', name, ...detail }),
    log: (level: 'debug' | 'info', message: string) => void send({ type: 'log', level, message }),
  }
}
