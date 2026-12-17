import { createApp, shallowRef } from 'vue'
import type { App, ShallowRef, VNode } from 'vue'
import { pageData } from './pageData'

export interface ElementState {
  attributes: Record<string, string | undefined>
  properties: Record<string, unknown>
  host: HTMLElement
}

interface PageElementOptions {
  attributes: readonly string[]
  properties: readonly string[]
  fromPage: string
  stylesheet: string
  view: (state: ElementState) => VNode | null
  attributesChanged?: (attributes: ElementState['attributes']) => void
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

// A Vue view for a page with no Vue of its own, in an open shadow root (or the page itself, `light`), redrawn as an
// attribute changes or a property's set.
export function pageElementClass({
  attributes,
  properties,
  fromPage,
  stylesheet,
  view,
  attributesChanged,
}: PageElementOptions): CustomElementConstructor {
  return class PageElement extends HTMLElement {
    static observedAttributes = [...attributes]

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
      attributesChanged?.(this.#attributes.value)
    }

    connectedCallback(): void {
      if (this.#app) return
      if (!this.#given.has(fromPage)) {
        const { data, problem } = pageData(this)
        if (problem) console.error(`[curlytail] ${problem}`)
        this.#properties[fromPage]!.value = data
      }
      const mount = Object.assign(document.createElement('div'), { className: 'curlytail-mount' })
      this.#drawingRoot().append(mount)
      const state = (): ElementState => ({
        attributes: this.#attributes.value,
        properties: Object.fromEntries(properties.map((name) => [name, this.#properties[name]!.value])),
        host: this,
      })
      this.#app = createApp({ render: () => view(state()) })
      this.#app.mount(mount)
    }

    disconnectedCallback(): void {
      this.#app?.unmount()
      this.#app = undefined
      this.querySelector(':scope > .curlytail-mount')?.remove()
      this.shadowRoot?.replaceChildren()
    }

    #drawingRoot(): ParentNode {
      if (this.hasAttribute('light')) {
        linkInPage(stylesheet)
        return this
      }
      const shadow = this.shadowRoot ?? this.attachShadow({ mode: 'open' })
      shadow.adoptedStyleSheets = [edgeSheet()]
      shadow.append(stylesheetLink(stylesheet))
      return shadow
    }
  }
}
