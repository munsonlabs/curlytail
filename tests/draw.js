import { mount } from '@vue/test-utils'
import * as entry from '@curlytail/core'

/**
 * Mounts a widget as each milestone draws one, so an earlier milestone's tests still run on later code: on its own
 * (milestone 1), with `values` by source (milestone 2), then with a kit whose sources read `data` (milestone 3 on).
 * `values` is `{ story: {...} }`; from milestone 3, each of its sources becomes a kit source giving that value.
 */
export function draw(root, values = {}) {
  const definition = { id: 'card', root }
  if (!entry.createKit) return mount(entry.Widget, { props: { definition, values } })
  const sources = Object.entries(values).map(([id, value]) => ({ id, setup: () => value }))
  return mount(entry.Widget, { props: { kit: entry.createKit({ sources }), definition, data: {} } })
}
