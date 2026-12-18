import { h } from 'vue'
import type { ElementOptions, SchemePreference } from '../types'
import { checkElementOptions, loaderFor } from './libraryLoaders'
import { pageElementClass } from './pageElement'
import WidgetView from './WidgetView.vue'

export function defineWidgetElement(options: ElementOptions): CustomElementConstructor {
  checkElementOptions('defineWidgetElement', options)
  const tag = options.tag ?? 'curlytail-widget'
  const defined = customElements.get(tag)
  if (defined) return defined
  const WidgetElement = pageElementClass({
    attributes: ['library', 'widget', 'channel', 'scheme', 'eager'],
    properties: ['data', 'context'],
    fromPage: 'data',
    stylesheet: options.stylesheet,
    view({ attributes, properties, host }) {
      const { library, widget, channel = 'live', scheme = 'auto', eager } = attributes
      if (!library) return null
      return h(WidgetView, {
        loader: loaderFor(options, library, channel),
        host,
        widget,
        data: properties.data,
        context: properties.context ?? options.context,
        scheme: scheme as SchemePreference,
        eager: eager !== undefined,
      })
    },
  })
  customElements.define(tag, WidgetElement)
  return WidgetElement
}
