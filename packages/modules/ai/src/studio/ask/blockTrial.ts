import { tokens } from '@curlytail/core'
import type { TokenValues } from '@curlytail/core'
import type { BlockTried } from '../../types/index'

// A block the AI wrote is tried before it's offered: run in a frame of its own, sandboxed to scripts alone (it can't reach
// the studio's page, its storage or its login), drawn with its defaults in the library's look. The frame says by message
// what its module exports, which elements it defined, and what went wrong.

const TRIAL_MS = 6_000

// JSON safe inside a `<script>`: a `</script>` in a string can't end it.
const scriptJson = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c')

// The library's look as CSS: every token's default, its own values over them.
export function lookCss(vars: TokenValues = {}) {
  const values: Record<string, unknown> = { ...Object.fromEntries(tokens.map((token) => [`--w-${token.name}`, token.default])), ...vars }
  return Object.entries(values)
    .filter(([name, value]) => /^--w-[a-z0-9-]+$/.test(name) && typeof value === 'string' && !/[;{}<]/.test(value))
    .map(([name, value]) => `${name}: ${String(value)};`)
    .join(' ')
}

// The frame's page: the code imported from a blob, each block it exports drawn with its defaults, and
// `{ trial, blocks, defined, problems, height }` told to its parent once drawn, and its height again as it changes.
export function trialPage({ code, key, vars, scheme = 'light' }: { code: string; key: string; vars?: TokenValues; scheme?: 'light' | 'dark' }) {
  return `<!doctype html>
<html><head><meta charset="utf-8">
<style>
  :root { color-scheme: ${scheme === 'dark' ? 'dark' : 'light'}; ${lookCss(vars)} }
  body { margin: 0; padding: 16px; background: var(--w-bg, transparent); color: var(--w-text); font-family: var(--w-font, system-ui, sans-serif); }
  .stage { display: grid; gap: 16px; }
</style></head>
<body><div class="stage"></div>
<script type="module">
  const KEY = ${scriptJson(key)}
  const problems = []
  const tell = (fields) => parent.postMessage({ trial: KEY, ...fields }, '*')
  // The page's own height, not the frame's: the root is never shorter than the frame it's in.
  const tall = () => Math.ceil(document.body.getBoundingClientRect().height)
  addEventListener('error', (event) => problems.push('It threw: ' + (event.message || event.error)))
  addEventListener('unhandledrejection', (event) => problems.push('It threw: ' + (event.reason?.message ?? event.reason)))
  const drawing = () => new Promise((done) => setTimeout(done, 80))
  try {
    const url = URL.createObjectURL(new Blob([${scriptJson(code)}], { type: 'text/javascript' }))
    const module = await import(url)
    const exported = module.default && typeof module.default === 'object' ? module.default : module
    const specs = JSON.parse(JSON.stringify(Array.isArray(exported.blocks) ? exported.blocks : []))
    const defined = specs.map((block) => block.element).filter((tag) => typeof tag === 'string' && customElements.get(tag))
    const stage = document.querySelector('.stage')
    const drawn = []
    for (const block of specs) {
      if (!defined.includes(block.element)) continue
      const element = document.createElement(block.element)
      for (const [name, prop] of Object.entries(block.props ?? {})) if (prop && 'default' in prop) element[name] = prop.default
      stage.append(element)
      drawn.push([block, element])
    }
    await drawing()
    for (const [block, element] of drawn)
      if (!(element.shadowRoot && element.shadowRoot.childNodes.length && element.getBoundingClientRect().height > 0))
        problems.push(block.type + " draws nothing with its defaults: it draws in its shadow root, at least a line's height")
    tell({ blocks: specs, defined, problems, height: tall() })
    new ResizeObserver(() => tell({ height: tall() })).observe(document.body)
  } catch (error) {
    tell({ blocks: [], defined: [], problems: [...problems, 'It threw as it loaded: ' + (error?.message ?? error)] })
  }
</script></body></html>`
}

function trialFrame(page: string) {
  const frame = document.createElement('iframe')
  frame.setAttribute('sandbox', 'allow-scripts')
  frame.setAttribute('referrerpolicy', 'no-referrer')
  frame.srcdoc = page
  return frame
}

interface Told {
  trial?: string
  blocks?: unknown[]
  defined?: string[]
  problems?: string[]
}

// The frame's first answer for `key`, or that it never gave one.
function heard(frame: HTMLIFrameElement, key: string): Promise<Told> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => finish({ blocks: [], problems: [`It didn't finish drawing within ${TRIAL_MS / 1000}s`] }), TRIAL_MS)
    function hear(event: MessageEvent<Told>) {
      if (event.source !== frame.contentWindow || event.data?.trial !== key || !('blocks' in event.data)) return
      finish(event.data)
    }
    function finish(told: Told) {
      clearTimeout(timer)
      removeEventListener('message', hear)
      resolve(told)
    }
    addEventListener('message', hear)
  })
}

let trials = 0

// A block's code tried in a frame no one sees: what it exports, and what went wrong running it.
export async function tryBlock(code: string, { vars }: { vars?: TokenValues } = {}): Promise<BlockTried> {
  const key = `trial-${++trials}`
  const frame = trialFrame(trialPage({ code, key, vars }))
  Object.assign(frame.style, { position: 'fixed', left: '-10000px', top: '0', width: '400px', height: '600px', visibility: 'hidden' })
  document.body.append(frame)
  try {
    const told = await heard(frame, key)
    return { blocks: told.blocks ?? [], problems: told.problems ?? [] }
  } finally {
    frame.remove()
  }
}
