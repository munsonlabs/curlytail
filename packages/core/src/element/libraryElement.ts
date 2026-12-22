import { createApp, shallowRef } from 'vue'
import type { App, ShallowRef, VNode } from 'vue'
import type { ElementOptions, LibraryLoader } from '../types'
import { loaderFor } from './libraryLoaders'

interface ElementState {
  attributes: Record<string, string | undefined>
  properties: Record<string, unknown>
  host: HTMLElement
}

interface LibraryElementOptions {
  definer: string
  tag: string
  attributes: readonly string[]
  properties: readonly string[]
  fromPage: string
  view: (state: ElementState, loader: LibraryLoader) => VNode | null
}

// What the page would hand down by inheritance (its font, its letter-spacing…) stops at a wrapper just inside the shadow
// root, which no page rule reaches. Custom properties aren't reset, so the page's `--w-…` still fill in tokens.
const EDGE = `
:host { display: block; }
.curlytail-mount { all: initial; display: block; }
.curlytail-problem { margin: 0; font: 0.875rem/1.4 system-ui, sans-serif; color: GrayText; }
`

let edge: CSSStyleSheet | undefined
const edgeSheet = (): CSSStyleSheet => {
  if (!edge) {
    edge = new CSSStyleSheet()
    edge.replaceSync(EDGE)
  }
  return edge
}

// A link, not a fetch: a stylesheet from another origin needs no CORS, and the browser reads one address once.
const stylesheetLink = (href: string): HTMLLinkElement => Object.assign(document.createElement('link'), { rel: 'stylesheet', href })

function linkInPage(href: string): void {
  if (![...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].some((link) => link.getAttribute('href') === href))
    document.head.append(stylesheetLink(href))
}

function checkElementOptions(what: string, options: Partial<ElementOptions> | undefined): void {
  if (!options?.kit?.blocks) throw new Error(`[curlytail] ${what} needs a kit`)
  if (typeof options.indexFor !== 'function') throw new Error(`[curlytail] ${what} needs indexFor: where a library’s channel index is`)
  if (typeof options.stylesheet !== 'string') throw new Error(`[curlytail] ${what} needs stylesheet: the address of the styles it draws with`)
}

// So a page with no script of its own can give an element its data.
function pageData(element: Element): { data?: unknown; problem?: string } {
  const script = element.querySelector(':scope > script[type="application/json"]')
  if (!script) return {}
  try {
    return { data: JSON.parse(script.textContent ?? '') }
  } catch {
    return { problem: `The JSON in <${element.localName}>’s script isn’t JSON` }
  }
}

// An element drawing from the library it names, defined once by its tag: a Vue view for a page with no Vue of its own,
// in an open shadow root (or the page itself, `light`), redrawn as an attribute changes or a property's set. Each has
// `library`, `channel` and `scheme`, and a `context` beside the options'.
export function defineLibraryElement(options: ElementOptions, element: LibraryElementOptions): CustomElementConstructor {
  checkElementOptions(element.definer, options)
  const tag = options.tag ?? element.tag
  const defined = customElements.get(tag)
  if (defined) return defined
  const attributes = ['library', 'channel', 'scheme', ...element.attributes]
  const properties = [...element.properties, 'context']

  class LibraryElement extends HTMLElement {
    static observedAttributes = attributes

    #properties: Record<string, ShallowRef<unknown>> = Object.fromEntries(properties.map((name) => [name, shallowRef()]))
    #attributes = shallowRef<Record<string, string | undefined>>({})
    #given = new Set<string>()
    #app: App | undefined

    constructor() {
      super()
      for (const name of properties) {
        // A page's script that ran before this was defined set it on the plain element: taken over, not lost.
        const wasSet = Object.hasOwn(this, name)
        const early: unknown = wasSet ? (this as unknown as Record<string, unknown>)[name] : undefined
        if (wasSet) delete (this as unknown as Record<string, unknown>)[name]
        Object.defineProperty(this, name, {
          get: () => this.#properties[name]!.value,
          set: (value: unknown) => {
            this.#given.add(name)
            this.#properties[name]!.value = value
          },
          configurable: true,
        })
        if (wasSet) (this as unknown as Record<string, unknown>)[name] = early
      }
    }

    attributeChangedCallback(): void {
      this.#attributes.value = Object.fromEntries(attributes.map((name) => [name, this.getAttribute(name) ?? undefined]))
      // In the page's head, not the shadow root, as an @font-face inside a shadow root isn't used.
      const { library } = this.#attributes.value
      if (library && options.fontsFor) linkInPage(options.fontsFor(library))
    }

    connectedCallback(): void {
      if (this.#app) return
      if (!this.#given.has(element.fromPage)) {
        const { data, problem } = pageData(this)
        if (problem) console.error(`[curlytail] ${problem}`)
        this.#properties[element.fromPage]!.value = data
      }
      const mount = Object.assign(document.createElement('div'), { className: 'curlytail-mount' })
      this.#drawingRoot().append(mount)
      this.#app = createApp({ render: () => this.#view() })
      this.#app.mount(mount)
    }

    disconnectedCallback(): void {
      this.#app?.unmount()
      this.#app = undefined
      this.querySelector(':scope > .curlytail-mount')?.remove()
      this.shadowRoot?.replaceChildren()
    }

    #view(): VNode | null {
      const { library, channel = 'live' } = this.#attributes.value
      if (!library) return null
      const state: ElementState = {
        attributes: this.#attributes.value,
        properties: Object.fromEntries(properties.map((name) => [name, this.#properties[name]!.value])),
        host: this,
      }
      return element.view(state, loaderFor(options, library, channel))
    }

    #drawingRoot(): ParentNode {
      if (this.hasAttribute('light')) {
        linkInPage(options.stylesheet)
        return this
      }
      const shadow = this.shadowRoot ?? this.attachShadow({ mode: 'open' })
      shadow.adoptedStyleSheets = [edgeSheet()]
      shadow.append(stylesheetLink(options.stylesheet))
      return shadow
    }
  }

  customElements.define(tag, LibraryElement)
  return LibraryElement
}
