// A kept extension's copy as the studio serves it: one block, drawn as an element of its own.
class TestBadge extends HTMLElement {
  #text = ''

  set text(value) {
    this.#text = String(value ?? '')
    this.textContent = this.#text
  }
  get text() {
    return this.#text
  }
}

if (!customElements.get('test-badge')) customElements.define('test-badge', TestBadge)

export default {
  blocks: [
    {
      type: 'TestBadge',
      element: 'test-badge',
      label: 'Badge',
      icon: 'i-lucide-badge',
      group: 'Test',
      container: false,
      props: { text: { type: 'string', default: 'New', accepts: ['string'], description: 'What it says' } },
    },
  ],
}
