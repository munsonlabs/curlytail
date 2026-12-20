import { blockProblem } from '../kit/checkedBlock'
import { extendKit } from '../kit/createKit'
import type { Block, Kit } from '../types'
import { elementComponent } from './elementComponent'

// A custom element's tag: lowercase, with a dash.
const TAG = /^[a-z][a-z0-9]*-[a-z0-9-]*$/

type Given = Partial<Block> & { element?: unknown }

const sentence = (text: string): string => text[0]!.toUpperCase() + text.slice(1)

// Where there's no registry to ask (a server), any tag is.
const definedHere = (tag: string): boolean => !globalThis.customElements || !!customElements.get(tag)

function asBlock(given: Given): Block | string {
  if (given?.component || given?.element === undefined) return given as Block
  const { element, ...spec } = given
  if (typeof element !== 'string' || !TAG.test(element)) return `${String(spec.type)}'s element is a custom element's tag: lowercase, with a dash`
  if (!definedHere(element)) return `It doesn't define <${element}>, which ${String(spec.type)} draws`
  return { ...spec, component: elementComponent(element, [...Object.keys(spec.props ?? {}), ...(spec.handle ? ['curlytail'] : [])]) } as Block
}

const clash = (type: string, kit: Kit, taken: Set<string>): string | undefined =>
  Object.hasOwn(kit.blocks, type) || taken.has(type)
    ? `The kit has a block called ${type} already: an extension's blocks are named for their maker, like AcmeChart`
    : undefined

function blocksOf(module: unknown, kit: Kit): Block[] | string {
  const exported = module as { default?: unknown; blocks?: unknown } | undefined
  const from = (typeof exported?.default === 'object' && exported.default !== null ? exported.default : exported) as { blocks?: unknown }
  if (!Array.isArray(from?.blocks) || !from.blocks.length) return 'It adds no blocks: export { blocks }'
  const blocks: Block[] = []
  const taken = new Set<string>()
  for (const given of from.blocks as Given[]) {
    const block = asBlock(given)
    if (typeof block === 'string') return block
    const problem = blockProblem(block) ?? clash(block.type, kit, taken)
    if (problem) return sentence(problem)
    taken.add(block.type)
    blocks.push(block)
  }
  return blocks
}

// Its blocks' tokens join the kit's, so one the kit has already is a file's mistake, answered as the others are.
export function joinExtension(module: unknown, kit: Kit): { kit: Kit; blocks: string[] } | string {
  const blocks = blocksOf(module, kit)
  if (typeof blocks === 'string') return blocks
  try {
    return { kit: extendKit(kit, { blocks }), blocks: blocks.map((block) => block.type) }
  } catch (why) {
    return sentence((why as Error).message.replace(/^\[curlytail\] /, ''))
  }
}
