import { type App, type InjectionKey, inject } from 'vue'
import type { Host } from '../types/host'

const HOST: InjectionKey<Host> = Symbol('curlytail-host')

export function provideHost(app: App, host: Host) {
  app.provide(HOST, host)
}

// For a part drawn in a studio or outside one (the mark): the host, or nothing.
export const injectHost = (): Host | undefined => inject(HOST, undefined)

export function useHost<Given extends Host = Host>(): Given {
  const host = injectHost()
  if (!host) throw new Error('[curlytail] useHost() is only for the pages and parts a studio draws.')
  return host as Given
}
