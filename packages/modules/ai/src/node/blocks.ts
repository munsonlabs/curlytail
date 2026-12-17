import type { BlockRequest } from '../types/index'
import { askingStep, modelFor } from './models'
import { type Progress, oneSteps, stepper } from './progress'
import type { AiTools } from './tools'

// A new block, at `/api/blocks`: written as a web component, one file of plain JavaScript, from what's asked, or a
// change to one told what was wrong with the last try. The request says what it's held to (its group, the tokens it may
// draw with), so this needs nothing of Curlytail's; what asked holds the answer to the rules and tries it.

// What's held to comes with the request, from `askForBlock`; a request from elsewhere may leave it out.
type BlockAsked = Pick<BlockRequest, 'prompt' | 'previous'> & Partial<Pick<BlockRequest, 'taken' | 'tokens' | 'group'>>

const GROUP = 'AI blocks'
const TOKENS = ['accent', 'text', 'muted', 'surface', 'border', 'font']

// A web component written as AI blocks are: what the model copies the shape of.
const exampleFor = (group: string) => `const TAG = 'ai-sparkline'

const numbersOf = (value) =>
  (Array.isArray(value) ? value : String(value ?? '').split(',')).map(Number).filter(Number.isFinite)

class AiSparkline extends HTMLElement {
  #values = []
  #label = ''

  constructor() {
    super()
    this.attachShadow({ mode: 'open' })
  }

  // Each prop is a property: set as Curlytail sets it (a list as a list), drawn again as it changes.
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
    const points = values.map((v, i) => \`\${(i / Math.max(1, values.length - 1)) * 200},\${50 - ((v - low) / span) * 50}\`).join(' ')
    this.shadowRoot.innerHTML = \`
      <style>
        :host { display: block; font-family: var(--w-font, inherit); color: var(--w-text, inherit); }
        .label { font-size: var(--w-caption-size, 0.8rem); color: var(--w-muted, inherit); }
        svg { display: block; width: 100%; height: 3.5rem; color: var(--w-accent, currentColor); overflow: visible; }
        @media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }
      </style>
      <div class="label"></div>
      <svg viewBox="0 0 200 50" preserveAspectRatio="none" role="img">
        <polyline points="\${points}" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" />
      </svg>\`
    // Text from props goes in as text, never as markup.
    this.shadowRoot.querySelector('.label').textContent = this.#label
  }
}

if (!customElements.get(TAG)) customElements.define(TAG, AiSparkline)

export default {
  blocks: [
    {
      type: 'AiSparkline',
      element: TAG,
      label: 'Sparkline',
      icon: 'i-lucide-chart-spline',
      group: '${group}',
      container: false,
      props: {
        values: { type: 'string', default: '3, 7, 5, 9, 12', accepts: ['string', 'array'], description: 'The numbers, in order: a list, or text separated by commas' },
        label: { type: 'string', default: 'Readers', accepts: ['string'], description: 'What the numbers are' },
      },
    },
  ],
}`

// The example as a request names its group, so a test holds it to the rules an answer is held to.
export const BLOCK_EXAMPLE = exampleFor(GROUP)

const systemFor = ({
  group,
  tokens,
}: {
  group: string
  tokens: readonly string[]
}) => `You write a new block for Curlytail: a piece a widget is built from, drawn in a publisher's app. It's always a web component: one file of plain JavaScript, a standard custom element, exporting its block. Answer with its name, the whole file, and a one-sentence note.

The file:
- Plain JavaScript only, one file: no import or import(), no framework (no Vue, React, Lit), nothing from a CDN.
- One class extending HTMLElement, with an open shadow root (attachShadow({ mode: 'open' })). All of it drawn in the shadow, with a <style> there.
- Defined once: if (!customElements.get(TAG)) customElements.define(TAG, TheClass). The tag is ai- and then its name, lowercase with dashes (ai-swingometer).
- export default { blocks: [ oneBlock ] }, exactly one block: type is Ai and then its name in PascalCase (AiSwingometer), element is its tag, group is "${group}", container: false, a label (what an editor finds it by in Insert), and an icon (a Lucide icon as Nuxt UI names it: i-lucide-gauge).
- Each prop in props: its type (string, number, boolean, or enum with options), a default it draws well with, what it accepts (["string"], ["number"], ["string", "array"] for a list), and a description of what it's for and what its values mean ("the swing in points: positive towards to"), which another AI reads when it builds widgets.
- Each prop is a property on the element, with a getter and a setter that draws again: Curlytail sets them as properties, a list as a list. A list prop accepts text too, split on commas.
- What it draws comes only from its props. Nothing over the network (no fetch, no WebSocket), nothing kept in the browser (no localStorage, no cookies), nothing of the page around it (no document.body, no document.querySelector, no window.parent): only its own element and shadow. document.createElement and createElementNS are fine for its own parts. No eval, no new Function, no <script>.
- Text from props goes in as text (textContent), never as markup.
- When something happens in it that the app might act on (a choice, a vote, a play), it dispatches an event from the element, this.dispatchEvent(new CustomEvent('vote', { detail: what })), and lists it in its block's events: { vote: { description: 'what the event carries' } }. A widget binds it to one of the app's actions; the block never reaches the app itself.
- Its look follows the library it's in, through these CSS variables, each with a fallback: ${tokens.map((name) => `--w-${name}`).join(', ')}. No colours of its own except where the thing itself has them (a party's colour, a flag), and no fonts of its own: inherit, or var(--w-font) and var(--w-font-heading).
- It works at a phone's width and wider (width: 100%), and still with prefers-reduced-motion. Movement is a CSS transition as a value changes, not a timer, unless the block is about time (a countdown, a ticker).

Here is one, to copy the shape of:

\`\`\`js
${exampleFor(group)}
\`\`\`

When you're given <previous>, change that block as asked, keeping what wasn't asked about. When it has <issues>, your last try broke those rules or failed when it ran: fix each.`

const SCHEMA = {
  type: 'object',
  properties: {
    name: { type: 'string', description: 'What the block is, in a few words: "swingometer"' },
    code: { type: 'string', description: 'The whole file' },
    note: { type: 'string', description: 'One sentence on what it draws, and its props.' },
  },
  required: ['name', 'code', 'note'],
}

// What the model's asked: the request in words, the types the kit has, and the block to change with what was wrong.
function contentOf({ prompt, taken = [], previous }: BlockAsked) {
  const parts = [`<request>\n${prompt}\n</request>`]
  if (taken.length) parts.push(`<taken>\nThe kit has these block types already, so don't use them: ${taken.join(', ')}\n</taken>`)
  if (previous?.code) parts.push(`<previous>\n${previous.code}\n</previous>`)
  if (previous?.issues?.length) parts.push(`<issues>\n${previous.issues.map((issue) => `- ${issue}`).join('\n')}\n</issues>`)
  return parts.join('\n\n')
}

export async function generateBlock(asked: BlockAsked, signal: AbortSignal | undefined, progress: Progress | undefined, { ask }: AiTools) {
  if (typeof asked?.prompt !== 'string' || !asked.prompt.trim()) throw new Error('Say what the block should be.')
  const step = stepper(progress)
  step(askingStep(asked.previous ? ' to change the block' : ' for the block'))
  const answer = (await ask(
    {
      ...modelFor('blocks'),
      system: systemFor({ group: asked.group ?? GROUP, tokens: asked.tokens ?? TOKENS }),
      content: [{ type: 'text', text: contentOf(asked) }],
      schema: SCHEMA,
      onProgress: oneSteps(step, 'Writing it'),
    },
    signal,
  )) as { code?: unknown } | undefined
  if (typeof answer?.code !== 'string') throw new Error('The AI answered without a block.')
  return answer
}
