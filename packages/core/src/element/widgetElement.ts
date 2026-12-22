import { h } from 'vue'
import type { ElementOptions, SchemePreference } from '../types'
import { defineLibraryElement } from './libraryElement'
import WidgetView from './WidgetView.vue'

export function defineWidgetElement(options: ElementOptions): CustomElementConstructor {
  return defineLibraryElement(options, {
    definer: 'defineWidgetElement',
    tag: 'curlytail-widget',
    attributes: ['widget', 'eager'],
    properties: ['data'],
    fromPage: 'data',
    view: ({ attributes, properties, host }, loader) =>
      h(WidgetView, {
        loader,
        host,
        widget: attributes.widget,
        data: properties.data,
        context: properties.context ?? options.context,
        scheme: (attributes.scheme ?? 'auto') as SchemePreference,
        eager: attributes.eager !== undefined,
      }),
  })
}
