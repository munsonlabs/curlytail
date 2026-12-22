import type { VNode } from 'vue'
import type { ElementOptions, LibraryLoader } from '../types'
import { checkElementOptions, loaderFor } from './libraryLoaders'
import { linkInPage, pageElementClass } from './pageElement'
import type { ElementState } from './pageElement'

interface LibraryElement {
  definer: string
  tag: string
  attributes: readonly string[]
  properties: readonly string[]
  fromPage: string
  view: (state: ElementState, loader: LibraryLoader) => VNode | null
}

// An element drawing from the library it names, defined once by its tag. Each has `library`, `channel` and `scheme`,
// and a `context` beside the options'.
export function defineLibraryElement(options: ElementOptions, element: LibraryElement): CustomElementConstructor {
  checkElementOptions(element.definer, options)
  const tag = options.tag ?? element.tag
  const defined = customElements.get(tag)
  if (defined) return defined
  const LibraryElement = pageElementClass({
    attributes: ['library', 'channel', 'scheme', ...element.attributes],
    properties: [...element.properties, 'context'],
    fromPage: element.fromPage,
    stylesheet: options.stylesheet,
    view(state) {
      const { library, channel = 'live' } = state.attributes
      if (!library) return null
      // In the page's head, not the shadow root, as an @font-face inside a shadow root isn't used.
      if (options.fontsFor) linkInPage(options.fontsFor(library))
      return element.view(state, loaderFor(options, library, channel))
    },
  })
  customElements.define(tag, LibraryElement)
  return LibraryElement
}
