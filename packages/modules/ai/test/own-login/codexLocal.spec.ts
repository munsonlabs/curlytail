// @vitest-environment node
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vite-plus/test'
import { type AskProgress, askCodex, type ImageBlock, type JsonSchema } from '../../src/own-login'
import { promptFor } from '../../src/own-login/codex/askCodex'
import { parseReply } from '../../src/own-login/reply'
import { codexFailure, createCodexProgress } from '../../src/own-login/codex/codexStream'
import { strictSchema, withoutNulls } from '../../src/own-login/codex/strictSchema'

describe('strictSchema', () => {
  it('closes every object, requiring each property and letting an optional one be null', () => {
    const schema = {
      type: 'object',
      properties: { vars: { type: 'object', properties: { '--w-bg': { type: 'string' } }, additionalProperties: false }, note: { type: 'string' } },
      required: ['note'],
    }
    expect(strictSchema(schema)).toEqual({
      type: 'object',
      properties: {
        vars: {
          anyOf: [
            {
              type: 'object',
              properties: { '--w-bg': { anyOf: [{ type: 'string' }, { type: 'null' }] } },
              required: ['--w-bg'],
              additionalProperties: false,
            },
            { type: 'null' },
          ],
        },
        note: { type: 'string' },
      },
      required: ['vars', 'note'],
      additionalProperties: false,
    })
  })

  it('has nothing for what strict mode can’t say: a map, an open object, a oneOf, an answer that isn’t an object', () => {
    const answer = (inner: JsonSchema) => ({ type: 'object', properties: { inner }, required: ['inner'] })
    expect(strictSchema(answer({ type: 'object', additionalProperties: { type: 'string' } }))).toBeUndefined()
    expect(strictSchema(answer({ type: 'object' }))).toBeUndefined()
    expect(strictSchema(answer({ oneOf: [{ type: 'string' }] }))).toBeUndefined()
    expect(strictSchema(answer({}))).toBeUndefined()
    expect(strictSchema({ type: 'array', items: { type: 'string' } })).toBeUndefined()
  })

  it('takes the nulls out of an answer, as the original schema would have it', () => {
    expect(withoutNulls({ vars: { a: '1', b: null }, list: [{ c: null, d: 2 }], note: 'x' })).toEqual({
      vars: { a: '1' },
      list: [{ d: 2 }],
      note: 'x',
    })
  })
})

describe('reading Codex', () => {
  it('hears thinking, then writing, then the whole answer, as Claude is heard', () => {
    const heard: AskProgress[] = []
    const hear = createCodexProgress((p) => heard.push(p))
    hear({ type: 'turn.started' })
    hear({ type: 'item.started', item: { type: 'reasoning' } })
    hear({ type: 'item.completed', item: { type: 'reasoning', text: '…' } })
    hear({ type: 'item.started', item: { type: 'agent_message' } })
    hear({ type: 'item.completed', item: { type: 'agent_message', text: '{"a":1}' } })
    hear({ type: 'item.started', item: { type: 'reasoning' } })
    expect(heard).toEqual([{ stage: 'thinking' }, { stage: 'writing' }, { stage: 'writing', written: '{"a":1}' }])
  })

  it('says what went wrong when the turn failed', () => {
    expect(codexFailure({ type: 'turn.failed', error: { message: 'Usage limit reached' } })).toBe('Usage limit reached')
    expect(codexFailure({ type: 'error', message: 'Reconnecting' })).toBe('Reconnecting')
    expect(codexFailure({ type: 'turn.completed' })).toBeUndefined()
  })

  it('reads the reply as JSON, a fence round it or not', () => {
    expect(parseReply('{"a":[1]}')).toEqual({ a: [1] })
    expect(parseReply('```json\n{"a":1}\n```')).toEqual({ a: 1 })
  })

  it('asks for the schema in words only when it can’t be sent as one', () => {
    expect(promptFor({ system: 'S', text: 'T', schema: {}, strict: { type: 'object' } })).not.toContain('<schema>')
    expect(promptFor({ system: 'S', text: 'T', schema: { type: 'array' }, strict: undefined })).toContain('<schema>\n{"type":"array"}\n</schema>')
  })
})

describe('askCodex', () => {
  const path = process.env.PATH
  let folder: string
  beforeAll(() => {
    folder = mkdtempSync(join(tmpdir(), 'codex-bin-'))
    const script = join(folder, 'codex')
    writeFileSync(
      script,
      `#!/usr/bin/env node
const { readFileSync, writeFileSync } = require('node:fs')
let input = ''
process.stdin.on('data', (c) => (input += c)).on('end', () => {
  const args = process.argv.slice(2)
  const after = (flag) => (args.includes(flag) ? args[args.indexOf(flag) + 1] : undefined)
  const say = (event) => console.log(JSON.stringify(event))
  say({ type: 'thread.started', thread_id: 't' })
  if (input.includes('fail')) return say({ type: 'turn.failed', error: { message: 'Usage limit reached' } })
  say({ type: 'item.started', item: { type: 'reasoning' } })
  const schema = after('--output-schema')
  const answer = {
    model: after('--model') ?? null,
    effort: args.find((a) => a.startsWith('model_reasoning_effort')) ?? null,
    schema: schema ? JSON.parse(readFileSync(schema, 'utf8')).additionalProperties : 'in words',
    told: input.includes('<instructions>\\nBe brief.') && input.includes('Hello'),
    pictures: args.filter((a) => a === '--image').length,
    left: null,
  }
  say({ type: 'item.completed', item: { type: 'agent_message', text: JSON.stringify(answer) } })
  writeFileSync(after('--output-last-message'), (schema ? '' : '\`\`\`json\\n') + JSON.stringify(answer) + (schema ? '' : '\\n\`\`\`'))
  say({ type: 'turn.completed' })
})
`,
    )
    chmodSync(script, 0o755)
    process.env.PATH = `${folder}${delimiter}${path}`
  })
  afterAll(() => {
    process.env.PATH = path
    rmSync(folder, { recursive: true, force: true })
  })

  const STRICT = { type: 'object', properties: { note: { type: 'string' } }, required: ['note'] }

  it('sends the instructions and the request, with the schema strict mode can hold, and drops the nulls it brings', async () => {
    const answer = await askCodex({ system: 'Be brief.', content: 'Hello', schema: STRICT, model: 'gpt-x', effort: 'max' })
    expect(answer).toEqual({ model: 'gpt-x', effort: 'model_reasoning_effort="xhigh"', schema: false, told: true, pictures: 0 })
  })

  it('asks for a schema it can’t hold in words, reads the JSON it writes, and passes pictures as files', async () => {
    const picture: ImageBlock = { type: 'image', source: { type: 'base64', media_type: 'image/png', data: 'aGk=' } }
    const answer = await askCodex({ system: 'Be brief.', content: [picture, { type: 'text', text: 'Hello' }], schema: { type: 'array' } })
    expect(answer).toMatchObject({ model: null, effort: null, schema: 'in words', told: true, pictures: 1, left: null })
  })

  it('tells what was heard as it went, and rejects with what Codex said went wrong', async () => {
    const heard: string[] = []
    await askCodex({ system: '', content: 'Hi', schema: STRICT, onProgress: (p) => heard.push(p.stage) })
    expect(heard).toEqual(['thinking', 'writing', 'writing'])
    await expect(askCodex({ system: '', content: 'fail', schema: STRICT })).rejects.toThrow('Usage limit reached')
  })
})
