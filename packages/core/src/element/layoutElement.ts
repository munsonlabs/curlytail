import { h } from 'vue'
import type { ElementOptions, SchemePreference } from '../types'
import { defineLibraryElement } from './libraryElement'
import LayoutView from './LayoutView.vue'

export function defineLayoutElement(options: ElementOptions): CustomElementConstructor {
  return defineLibraryElement(options, {
    definer: 'defineLayoutElement',
    tag: 'curlytail-layout',
    attributes: ['layout'],
    properties: ['items'],
    fromPage: 'items',
    view: ({ attributes, properties, host }, loader) =>
      attributes.layout
        ? h(LayoutView, {
            loader,
            host,
            layout: attributes.layout,
            items: Array.isArray(properties.items) ? properties.items : [],
            context: properties.context ?? options.context,
            scheme: (attributes.scheme ?? 'auto') as SchemePreference,
          })
        : null,
  })
}
