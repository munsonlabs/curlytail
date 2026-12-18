import { inject } from 'vue'

const HOST = Symbol('curlytail-host')

/** Gives every page and part of `app` the studio's host. */
export function provideHost(app, host) {
  app.provide(HOST, host)
}

/** The host, for a part drawn in a studio or outside one: or nothing. */
export const injectHost = () => inject(HOST, undefined)

/** The host, for the pages and parts a studio draws: anywhere else is a mistake. */
export function useHost() {
  const host = injectHost()
  if (!host) throw new Error('[curlytail] useHost() is only for the pages and parts a studio draws.')
  return host
}
