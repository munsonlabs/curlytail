const TAG = 'chart-sparkline'

// A list as it is, or typed as text, `4, 8, 15`: anything that isn't a number left out.
const numbersOf = (value) =>
  (Array.isArray(value) ? value : String(value ?? '').split(','))
    .map((each) => (typeof each === 'string' ? each.trim() : each))
    .filter((each) => each !== '' && each !== null)
    .map(Number)
    .filter(Number.isFinite)

// The lowest at the foot of the box, the highest at its top.
export function pathOf(values, width, height) {
  if (values.length < 2) return ''
  const low = Math.min(...values)
  const span = Math.max(...values) - low || 1
  const x = (i) => ((i / (values.length - 1)) * width).toFixed(1)
  const y = (value) => (height - ((value - low) / span) * height).toFixed(1)
  return values.map((value, i) => `${i ? 'L' : 'M'}${x(i)},${y(value)}`).join(' ')
}

const escaped = (text) => String(text).replace(/[&<>"]/g, (character) => `&#${character.charCodeAt(0)};`)

// Its colours are CSS variables, which reach into its shadow: it follows the library's look, light or dark.
const STYLE = `
  :host { display: block; color: var(--w-accent, currentColor); font: inherit; }
  .top { display: flex; justify-content: space-between; align-items: baseline; gap: 0.5rem; }
  .label { font-size: var(--w-caption-size, 0.8em); color: var(--w-muted, inherit); }
  .last { font-size: var(--w-title-size, 1.4em); font-weight: 700; color: var(--w-text, inherit); }
  svg { display: block; width: 100%; height: 3.5rem; overflow: visible; }
`

class ChartSparkline extends HTMLElement {
  #values = []
  #label = ''

  constructor() {
    super()
    this.attachShadow({ mode: 'open' })
  }

  get values() {
    return this.#values
  }

  set values(value) {
    this.#values = numbersOf(value)
    this.draw()
  }

  get label() {
    return this.#label
  }

  set label(value) {
    this.#label = String(value ?? '')
    this.draw()
  }

  connectedCallback() {
    this.draw()
  }

  draw() {
    const values = this.#values
    this.shadowRoot.innerHTML = `<style>${STYLE}</style>
      <div class="top"><span class="label">${escaped(this.#label)}</span><span class="last">${values.at(-1) ?? ''}</span></div>
      <svg viewBox="0 0 200 50" preserveAspectRatio="none" role="img" aria-label="${escaped(`${this.#label}: ${values.join(', ')}`)}">
        <path d="${pathOf(values, 200, 50)}" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round" />
      </svg>`
  }
}

if (globalThis.customElements && !customElements.get(TAG)) customElements.define(TAG, ChartSparkline)

export default {
  blocks: [
    {
      type: 'Sparkline',
      label: 'Sparkline',
      icon: 'i-lucide-chart-spline',
      group: 'Charts',
      element: TAG,
      container: false,
      props: {
        values: { type: 'string', default: '3, 7, 5, 9, 8, 12, 11, 15', accepts: ['string', 'list'] },
        label: { type: 'string', default: 'Readers', accepts: ['string'] },
      },
    },
  ],
}
