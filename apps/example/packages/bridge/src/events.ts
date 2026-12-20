import type { AppUpdate, BridgeEvent } from './types'

type Listener = (update?: AppUpdate) => void

export function createEvents() {
  const listeners = new Map<BridgeEvent, Set<Listener>>()
  return {
    on(event: BridgeEvent, listener: Listener): () => void {
      const heard = listeners.get(event) ?? new Set()
      listeners.set(event, heard.add(listener))
      return () => heard.delete(listener)
    },
    emit(event: BridgeEvent, update?: AppUpdate): void {
      for (const listener of listeners.get(event) ?? []) listener(update)
    },
  }
}
