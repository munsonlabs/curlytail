import { describe, expect, it, vi } from 'vite-plus/test'
import {
  AI_BLOCK_GROUP,
  aiBlocksFiles,
  askUntilItFits,
  blockCodeProblems,
  blockName,
  blockRequest,
  blockSpecProblems,
  checkBlock,
} from '@curlytail/ai/requests'
import type { BlockAnswer, BlockRequest, BlockTried, MadeBlock } from '@curlytail/ai/requests'

const CODE = `class AiDial extends HTMLElement {
  constructor() { super(); this.attachShadow({ mode: 'open' }) }
  connectedCallback() { this.shadowRoot.innerHTML = '<style>:host{display:block;color:var(--w-accent)}</style>dial' }
}
if (!customElements.get('ai-dial')) customElements.define('ai-dial', AiDial)
export default { blocks: [] }`

const block = {
  type: 'AiDial',
  element: 'ai-dial',
  label: 'Dial',
  group: AI_BLOCK_GROUP,
  container: false,
  props: { value: { type: 'number', default: 50, description: 'How far round, out of 100' } },
}

describe('a block the AI writes', () => {
  it('is a web component and nothing else: one file, its own element in its shadow, exporting its block', () => {
    expect(blockCodeProblems(CODE)).toEqual([])
    expect(blockCodeProblems(`import { ref } from 'vue'\n${CODE}`)).toEqual([expect.stringMatching(/imports nothing/)])
    expect(blockCodeProblems(CODE.replace('dial', "' + fetch('/x')"))).toEqual([expect.stringMatching(/network/)])
    expect(blockCodeProblems(`${CODE}\ndocument.body.append(1)`)).toEqual([expect.stringMatching(/only its own element/)])
    expect(blockCodeProblems(`${CODE}\nconst svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')`)).toEqual([])
  })

  it('is refused when its file doesn’t define its element or export its block', () => {
    expect(blockCodeProblems(CODE.replace(/if \(!customElements[^\n]+\n/, ''))).toEqual([expect.stringMatching(/^It defines its element/)])
    expect(blockCodeProblems(CODE.replace('export default { blocks: [] }', ''))).toEqual([expect.stringMatching(/^It exports its block/)])
  })

  it('exports one block named as AI blocks are, its props each with a default and what it’s for', () => {
    expect(blockSpecProblems([block])).toEqual([])
    expect(blockSpecProblems([block, block])).toEqual([expect.stringMatching(/one block/)])
    expect(blockSpecProblems([{ ...block, type: 'Dial', element: 'dial-x' }])).toHaveLength(2)
    expect(blockSpecProblems([block], ['AiDial'])).toEqual([expect.stringMatching(/has a AiDial already/)])
    expect(blockSpecProblems([{ ...block, props: { value: { type: 'number' } } }])).toHaveLength(2)
  })

  it('is asked for again with what was wrong until one works, tried only once its code is right', async () => {
    const answers: BlockAnswer[] = [
      { name: 'Dial', code: `import x from 'y'\n${CODE}` },
      { name: 'Dial', code: CODE },
    ]
    const generate = vi.fn(async (_request: BlockRequest) => answers.shift()!)
    const tryIt = vi.fn(async (): Promise<BlockTried> => ({ blocks: [block], problems: [] }))
    const steps: string[] = []
    const made = await askUntilItFits<BlockAnswer, MadeBlock>({
      firstStep: 'Writing the block',
      onStep: (step) => steps.push(step),
      ask: (attempt) => generate(blockRequest({ prompt: 'a dial', taken: [], attempt })),
      check: (answer) => checkBlock(answer, { tryIt, taken: [], onTrying: () => steps.push('Trying it') }),
    })
    expect(made).toMatchObject({ passed: { name: 'dial', code: CODE, block } })
    expect(generate.mock.calls[1]![0]).toMatchObject({ prompt: 'a dial', attempt: { problems: [expect.stringMatching(/imports nothing/)] } })
    expect(generate.mock.calls[1]![0]).not.toHaveProperty('block')
    expect(tryIt).toHaveBeenCalledOnce()
    expect(steps).toEqual(['Writing the block', expect.stringMatching(/^Didn’t fit: It imports nothing/), 'Asking again (2 of 3)', 'Trying it'])
  })

  it('being changed is sent on every try, with what was wrong with the last', () => {
    const failed = { answer: { code: 'the try' }, problems: ['It imports nothing'] }
    expect(blockRequest({ prompt: 'make it red', block: { code: 'the dial' }, taken: [] })).not.toHaveProperty('attempt')
    expect(blockRequest({ prompt: 'make it red', block: { code: 'the dial' }, taken: [], attempt: failed })).toMatchObject({
      block: { code: 'the dial' },
      attempt: failed,
    })
  })

  it('says what trying it found wrong', async () => {
    const tryIt = async (): Promise<BlockTried> => ({ blocks: [], problems: ['It threw: x is not defined'] })
    expect(await checkBlock({ name: 'Dial', code: CODE }, { tryIt, taken: [] })).toEqual({
      problems: ['It threw: x is not defined', expect.stringMatching(/one block/)],
    })
  })

  it('is kept with the library’s others in one extension, a file each and an index adding them all', () => {
    const files = aiBlocksFiles([
      { name: 'Dial', code: CODE },
      { name: 'Seat tracker!', code: CODE },
    ])
    expect(Object.keys(files).sort()).toEqual(['blocks.json', 'blocks/dial.js', 'blocks/seat-tracker.js', 'index.js'])
    expect(files['index.js']).toContain('import block1 from "./blocks/seat-tracker.js"')
    expect(blockName('')).toBe('block')
  })
})
