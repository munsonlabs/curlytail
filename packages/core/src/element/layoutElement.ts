import { h } from 'vue'
import type { ElementOptions, SchemePreference } from '../types'
import { checkElementOptions, loaderFor } from './libraryLoaders'
import { pageElementClass } from './pageElement'
import LayoutView from './LayoutView.vue'

export function defineLayoutElement(options: ElementOptions): CustomElementConstructor {
  checkElementOptions('defineLayoutElement', options)
  const tag = options.tag ?? 'curlytail-layout'
  const defined = customElements.get(tag)
  if (defined) return defined
  const LayoutElement = pageElementClass({
    attributes: ['library', 'layout', 'channel', 'scheme'],
    properties: ['items', 'context'],
    fromPage: 'items',
    stylesheet: options.stylesheet,
    view({ attributes, properties, host }) {
      const { library, layout, channel = 'live', scheme = 'auto' } = attributes
      if (!library || !layout) return null
      return h(LayoutView, {
        loader: loaderFor(options, library, channel),
        host,
        layout,
        items: Array.isArray(properties.items) ? properties.items : [],
        context: properties.context ?? options.context,
        scheme: scheme as SchemePreference,
      })
    },
  })
  customElements.define(tag, LayoutElement)
  return LayoutElement
}
