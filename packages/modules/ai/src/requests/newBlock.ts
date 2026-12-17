import { STABLE_TOKENS } from '@curlytail/core/editing'
import type { AskingForBlock, BlockAnswer, MadeBlock } from '../types/index'
import { askUntilItFits } from './asking'

// A block asked for in words: always a web component, one file of plain JavaScript that defines its element, draws in
// its shadow from the library's tokens and exports its block. A library loads it as it does any extension, with no
// framework to match and nothing to build, and its shadow keeps it from the page around it. Its code is held to that as
// text before it's tried, and what trying it found to the block's spec, so only one that works is kept.

// The extension a library keeps its AI-made blocks in, all in one, and where Insert offers them.
export const AI_BLOCKS = 'ai-blocks'
export const AI_BLOCK_GROUP = 'AI blocks'

// What an AI-made block's code mustn't have, and what it must, each a sentence the AI is told when it does.
const FORBIDDEN: [RegExp, string][] = [
  [/^\s*import\s|\bimport\s*\(/m, 'It imports nothing: one file of plain JavaScript, with nothing from anywhere else, no framework'],
  [/\bfetch\s*\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon/, 'It reaches nothing over the network: what it draws comes in its props'],
  [/\beval\s*\(|new\s+Function\s*\(/, 'It runs no code made from text (eval, new Function)'],
  [/document\.cookie|localStorage|sessionStorage|indexedDB/, "It keeps nothing in the browser: cookies and storage are the app's"],
  [
    /\bwindow\.(parent|top|opener|location)\b|\bdocument\.(querySelector|querySelectorAll|getElementById|body|head|documentElement)\b/,
    'It touches only its own element and its shadow, nothing of the page around it',
  ],
  [/<script/i, 'It writes no <script> anywhere'],
]

const REQUIRED: [RegExp, string][] = [
  [/extends\s+HTMLElement/, 'Its element is a class that extends HTMLElement'],
  [/attachShadow\s*\(/, 'It draws in a shadow root (attachShadow), with its styles in it'],
  [/customElements\.define\s*\(/, 'It defines its element, once: if (!customElements.get(tag)) customElements.define(tag, …)'],
  [/export\s+default/, 'It exports its block: export default { blocks: [ … ] }'],
]

// What's wrong with a block's code read as text, each a sentence; none when it's a web component as asked.
export function blockCodeProblems(code: unknown): string[] {
  if (typeof code !== 'string' || !code.trim()) return ['It answers its code, as text']
  return [...FORBIDDEN.filter(([pattern]) => pattern.test(code)), ...REQUIRED.filter(([pattern]) => !pattern.test(code))].map(([, why]) => why)
}

type Loose = Record<string, unknown>

const isRecord = (value: unknown): value is Loose => typeof value === 'object' && value !== null && !Array.isArray(value)

// What's wrong with the blocks its file exports, as trying it found them: one block, named as AI blocks are and none
// already `taken`, in their group, saying what it is and what each prop is for, each with its default.
export function blockSpecProblems(blocks: unknown, taken: readonly string[] = []): string[] {
  if (!Array.isArray(blocks) || blocks.length !== 1 || !isRecord(blocks[0])) return ['It exports one block: export default { blocks: [ oneBlock ] }']
  const block = blocks[0]
  const problems: string[] = []
  const type = typeof block.type === 'string' ? block.type : ''
  const element = typeof block.element === 'string' ? block.element : ''
  if (!/^Ai[A-Z][A-Za-z0-9]*$/.test(type)) problems.push(`Its type is Ai and then its name, PascalCase: AiSwingometer, not "${type}"`)
  if (!/^ai-[a-z0-9-]+$/.test(element)) problems.push(`Its element's tag is ai- and then its name: ai-swingometer, not "${element}"`)
  if (taken.includes(type)) problems.push(`The kit has a ${type} already: name it something else`)
  if (block.container !== false) problems.push('It holds no other blocks: container: false')
  if (block.group !== AI_BLOCK_GROUP) problems.push(`Its group is "${AI_BLOCK_GROUP}"`)
  if (typeof block.label !== 'string' || !block.label.trim()) problems.push('Its label names it as an editor finds it in Insert')
  for (const [name, prop] of Object.entries(isRecord(block.props) ? block.props : {})) {
    if (!isRecord(prop) || !('default' in prop)) problems.push(`Its prop ${name} has a default, so it draws as it's added`)
    if (!isRecord(prop) || typeof prop.description !== 'string' || !prop.description)
      problems.push(`Its prop ${name} says what it's for (description)`)
  }
  return problems
}

// A block's name as its file is called: `Seat tracker!` is `seat-tracker`.
export const blockName = (value: string | undefined) =>
  (value ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'block'

// Asks for a block until one works: its code held to a web component's rules, then tried, what trying it found held to
// the block's spec. Throws saying why when none would do.
export async function askForBlock({ generate, tryIt, prompt, previous, taken = [], onStep = () => {}, signal }: AskingForBlock): Promise<MadeBlock> {
  const base = { prompt, taken, tokens: STABLE_TOKENS, group: AI_BLOCK_GROUP, ...(previous && { previous: { code: previous.code } }) }
  const result = await askUntilItFits<BlockAnswer, Record<string, unknown>>({
    asking: previous ? 'Changing the block' : 'Writing the block',
    ask: (attempt) => generate(attempt ? { ...base, previous: { code: attempt.answer.code, issues: attempt.issues } } : base, { signal }),
    check: async (answer) => {
      const problems = blockCodeProblems(answer?.code)
      if (problems.length) return { issues: problems }
      onStep('Trying it')
      const tried = await tryIt(answer.code!)
      const issues = [...(tried.problems ?? []), ...blockSpecProblems(tried.blocks, taken)]
      return issues.length ? { issues } : { passed: (tried.blocks as Record<string, unknown>[])[0]! }
    },
    onStep,
  })
  if ('issues' in result) throw new Error(`No block it wrote worked: ${result.issues.join('; ')}`)
  const { name, code, note } = result.answer
  return { name: blockName(name), code: code!, ...(note && { note }), block: result.passed }
}

// A library's AI blocks extension, from its blocks: each in a file of its own, an `index.js` adding them all, and a
// `blocks.json` naming them, for the next one kept to read them back.
export function aiBlocksFiles(blocks: readonly { name: string; code: string }[]): Record<string, string> {
  const files = Object.fromEntries(blocks.map((each) => [`blocks/${blockName(each.name)}.js`, each.code]))
  const paths = Object.keys(files)
  const index = [
    ...paths.map((path, i) => `import block${i} from ${JSON.stringify(`./${path}`)}`),
    '',
    `export default { blocks: [${paths.map((_, i) => `block${i}`).join(', ')}].flatMap((each) => each.blocks) }`,
    '',
  ].join('\n')
  const list = blocks.map((each) => ({ name: blockName(each.name), file: `blocks/${blockName(each.name)}.js` }))
  return { 'index.js': index, 'blocks.json': JSON.stringify(list), ...files }
}
