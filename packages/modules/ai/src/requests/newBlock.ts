import { isRecord } from '@curlytail/core/definitions'
import { STABLE_TOKENS } from '@curlytail/core/editing'
import type { BlockAnswer, BlockAsked, BlockChecking, BlockRequest, Checked, MadeBlock } from '../types/index'

// A block asked for in words: a web component in one file of plain JavaScript, kept only once it works.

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

// The request for a block, or for a change to one (`block`, sent on every try), with what was wrong with the last try.
export function blockRequest({ prompt, block, taken, attempt }: BlockAsked): BlockRequest {
  return { prompt, taken, tokens: STABLE_TOKENS, group: AI_BLOCK_GROUP, ...(block && { block: { code: block.code } }), ...(attempt && { attempt }) }
}

// A block's answer held to a web component's rules as text, then tried (`tryIt`, said first with `onTrying`), what
// trying it found held to the block's spec.
export async function checkBlock(answer: BlockAnswer, { tryIt, taken, onTrying = () => {} }: BlockChecking): Promise<Checked<MadeBlock>> {
  const codeProblems = blockCodeProblems(answer?.code)
  if (codeProblems.length) return { problems: codeProblems }
  onTrying()
  const tried = await tryIt(answer.code!)
  const problems = [...(tried.problems ?? []), ...blockSpecProblems(tried.blocks, taken)]
  if (problems.length) return { problems }
  const block = (tried.blocks as Record<string, unknown>[])[0]!
  return { passed: { name: blockName(answer.name), code: answer.code!, ...(answer.note && { note: answer.note }), block } }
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
