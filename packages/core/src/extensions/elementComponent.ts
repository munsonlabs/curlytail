import { defineComponent, h } from 'vue'
import type { Component } from 'vue'

// A list or an object is no use as an attribute's text, so it's always set as a property; the rest as Vue sets them.
const asSet = (props: Record<string, unknown>): Record<string, unknown> =>
  Object.fromEntries(
    Object.entries(props)
      .filter(([, value]) => value !== undefined)
      .map(([name, value]) => [typeof value === 'object' && value !== null ? `.${name}` : name, value]),
  )

export const elementComponent = (tag: string, props: readonly string[]): Component =>
  defineComponent({
    name: `Element:${tag}`,
    props: [...props],
    setup: (given) => () => h(tag, { ...asSet(given), style: { display: 'block' } }),
  })
