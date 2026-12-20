const TAG = 'example-saved-count'

const STYLE = `
  :host { display: inline-flex; align-items: baseline; gap: 0.3em; font-family: var(--w-font, inherit); color: var(--w-text, inherit); }
  .count { font-family: var(--w-title-font, inherit); font-size: var(--w-text-lg, 1.05rem); font-weight: var(--w-weight-bold, 700); }
  .label { font-size: var(--w-caption-size, 0.8rem); color: var(--w-muted, inherit); }
`

// Whichever bridge the page has, so only one with what this reads: nothing otherwise.
export function pageBridge() {
  const bridge = globalThis.exampleBridge
  return bridge && typeof bridge.on === 'function' && bridge.saved instanceof Set ? bridge : undefined
}

class ExampleSavedCount extends HTMLElement {
  #stop
  #label = 'saved'

  constructor() {
    super()
    this.attachShadow({ mode: 'open' })
  }

  get label() {
    return this.#label
  }

  set label(value) {
    this.#label = String(value ?? '')
    this.draw()
  }

  connectedCallback() {
    this.#stop = pageBridge()?.on('saved', () => this.draw())
    this.draw()
  }

  disconnectedCallback() {
    this.#stop?.()
    this.#stop = undefined
  }

  draw() {
    const bridge = pageBridge()
    if (!bridge) {
      this.shadowRoot.innerHTML = ''
      return
    }
    this.shadowRoot.innerHTML = `<style>${STYLE}</style><span class="count"></span><span class="label"></span>`
    this.shadowRoot.querySelector('.count').textContent = String(bridge.saved.size)
    this.shadowRoot.querySelector('.label').textContent = this.#label
  }
}

if (globalThis.customElements && !customElements.get(TAG)) customElements.define(TAG, ExampleSavedCount)

export default {
  blocks: [
    {
      type: 'ExampleSavedCount',
      label: 'Saved count',
      description: 'How many stories the reader has saved, read from the page’s bridge: nothing where there’s none',
      icon: 'i-lucide-bookmark-check',
      group: 'Reader',
      element: TAG,
      container: false,
      props: {
        label: { type: 'string', default: 'saved', accepts: ['string'] },
      },
    },
  ],
}
