import type { Bridge } from './types'

export function putOnPage(bridge: Bridge, page: { exampleBridge?: Bridge } = globalThis): Bridge {
  page.exampleBridge = bridge
  return bridge
}
