import { zipExtension } from '@curlytail/core/extensions'
import { download } from '@curlytail/pegboard'

// One web component in one file of plain JavaScript, with a README on how it's made: edit it, zip it, drop it back.
const SOURCE = `// A kit extension: one web component, one file of plain JavaScript. It defines its element as it loads, draws in its
// shadow from the library's look (the --w-* variables), and exports the block that names it.

const TAG = 'acme-sparkline'

const numbersOf = (value) => (Array.isArray(value) ? value : String(value ?? '').split(',')).map(Number).filter(Number.isFinite)

class AcmeSparkline extends HTMLElement {
  #values = []
  #label = ''

  constructor() {
    super()
    this.attachShadow({ mode: 'open' })
  }

  // Each prop is a property, set as Curlytail sets it (a list as a list), drawn again as it changes.
  set values(value) {
    this.#values = numbersOf(value)
    this.draw()
  }
  get values() {
    return this.#values
  }
  set label(value) {
    this.#label = String(value ?? '')
    this.draw()
  }
  get label() {
    return this.#label
  }

  connectedCallback() {
    this.draw()
  }

  draw() {
    const values = this.#values
    const low = Math.min(...values)
    const span = Math.max(...values) - low || 1
    const points = values.map((value, at) => \`\${(at / Math.max(1, values.length - 1)) * 200},\${50 - ((value - low) / span) * 50}\`).join(' ')
    this.shadowRoot.innerHTML = \`
      <style>
        :host { display: block; font-family: var(--w-font, inherit); color: var(--w-text, inherit); }
        .top { display: flex; justify-content: space-between; align-items: baseline; }
        .label { font-size: var(--w-text-sm, 0.8rem); color: var(--w-muted, inherit); }
        .last { font-size: var(--w-text-xl, 1.35rem); font-weight: var(--w-weight-bold, 700); }
        svg { display: block; width: 100%; height: 3.5rem; color: var(--w-accent, currentColor); overflow: visible; }
      </style>
      <div class="top"><span class="label"></span><span class="last"></span></div>
      <svg viewBox="0 0 200 50" preserveAspectRatio="none" role="img">
        <polyline points="\${points}" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" />
      </svg>\`
    // Text from props goes in as text, never as markup.
    this.shadowRoot.querySelector('.label').textContent = this.#label
    this.shadowRoot.querySelector('.last').textContent = values.at(-1) ?? ''
  }
}

if (!customElements.get(TAG)) customElements.define(TAG, AcmeSparkline)

export default {
  blocks: [
    {
      type: 'AcmeSparkline',
      element: TAG,
      label: 'Sparkline',
      icon: 'i-lucide-chart-spline',
      group: 'Acme',
      container: false,
      props: {
        values: { type: 'string', default: '3, 7, 5, 9, 8, 12, 11, 15', accepts: ['string', 'array'], description: 'The numbers, in order' },
        label: { type: 'string', default: 'Readers', accepts: ['string'], description: 'What the numbers are' },
      },
    },
  ],
}
`

const README = `# A kit extension

\`index.js\` is one web component in one file of plain JavaScript: \`<acme-sparkline>\`, a \`Sparkline\` block for the
studio's Insert panel. Change it into your own, zip this folder, and drop the zip on a library's **Extensions** page.
Its next release brings it to the app.

## What it exports

\`export default { blocks: [ … ] }\`, each block:

- \`type\`: PascalCase, named for its maker (\`AcmeSparkline\`), never one the kit has.
- \`element\`: its custom element's tag, lowercase with a dash (\`acme-sparkline\`), defined once as the file loads.
- \`label\`, \`icon\` (a Lucide icon: \`i-lucide-gauge\`) and \`group\`: how editors find it.
- \`container: false\`, and \`props\`: each with its \`type\`, \`default\`, what it \`accepts\` and a \`description\`.
- \`handle: true\`, to reach the app beyond its props: its element is given a \`curlytail\` property, with
  \`get(path)\`, \`subscribe(path, listener)\` (answering what stops it) and \`do(action, value)\`, the paths a widget
  binds (\`app.subscriber\`, \`actions.share\`), each action past the kit's guard and heard by its track.

## How it draws

- In its shadow root, with its styles there: nothing of the page reaches in but CSS variables.
- Each prop is a property with a setter that draws again: Curlytail sets them as properties, a list as a list.
- From the library's look, through its variables, each with a fallback: \`--w-text\`, \`--w-muted\`, \`--w-accent\`,
  \`--w-font\`, \`--w-text-sm\`, \`--w-text-xl\`, \`--w-weight-bold\` and the rest of the theme's.

## More than one file

A build of anything that makes custom elements (Lit, Svelte, Vue's \`defineCustomElement\`) works too: zip its output.
The module is \`index.js\`, or what \`package.json\` names; every \`.css\` in the zip is loaded first.
`

export const EXAMPLE_FILES = { 'index.js': SOURCE, 'README.md': README }

export const downloadExample = () =>
  download('extension-example.zip', new Blob([zipExtension(EXAMPLE_FILES) as BlobPart], { type: 'application/zip' }))
