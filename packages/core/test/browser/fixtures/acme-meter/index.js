class AcmeMeter extends HTMLElement {
  #label = ''
  #reading = 0

  set label(text) {
    this.#label = text
    this.#draw()
  }

  set reading(value) {
    this.#reading = value
    this.#draw()
  }

  #draw() {
    this.textContent = `${this.#label}: ${this.#reading}%`
  }
}

customElements.define('acme-meter', AcmeMeter)

export const blocks = [
  {
    type: 'AcmeMeter',
    element: 'acme-meter',
    container: false,
    props: { label: { type: 'string', default: '' }, reading: { type: 'number', default: 0 } },
  },
]
