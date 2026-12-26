import { PassThrough } from 'node:stream'
import { describe, expect, it } from 'vite-plus/test'
import type { AgentTool as Tool } from '@curlytail/ai/node'
import { MCP_VERSIONS as VERSIONS } from '@curlytail/sdk/mcp'
import { serveMcp } from '../src/mcp'

const tools: Tool[] = [
  {
    name: 'shout',
    description: 'Says it louder.',
    inputSchema: { type: 'object', properties: { words: { type: 'string' } }, required: ['words'] },
    run: ({ words }) => String(words).toUpperCase(),
  },
  { name: 'refuse', description: 'Says no.', inputSchema: { type: 'object' }, run: () => ({ text: 'Not like that', isError: true }) },
  {
    name: 'picture',
    description: 'Shows it.',
    inputSchema: { type: 'object' },
    run: () => ({ text: 'A dot', images: [{ data: 'iVBORw==', mimeType: 'image/png' }] }),
  },
  {
    name: 'break',
    description: 'Breaks.',
    inputSchema: { type: 'object' },
    run: () => {
      throw new Error('It broke')
    },
  },
]

// An agent of the test's own, in this process: each message a line in, each answer a line out, by the order of their
// ids (answers may come in any order; one to a line that isn't JSON has none, and comes last).
async function talk(lines: (string | object)[]) {
  const input = new PassThrough()
  const output = new PassThrough()
  let written = ''
  output.on('data', (chunk) => (written += chunk))
  const served = serveMcp({ name: 'test', version: '1.0.0', instructions: 'Shout first.', tools }, { input, output })
  for (const line of lines) input.write(`${typeof line === 'string' ? line : JSON.stringify({ jsonrpc: '2.0', ...line })}\n`)
  input.end()
  await served
  return written
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line) as { id: number | null; result?: any; error?: { code: number; message: string } })
    .sort((one, other) => (one.id ?? Infinity) - (other.id ?? Infinity))
}

describe('an MCP server on stdio', () => {
  it('says what it is and what it speaks, answers a ping, and lists its tools, answering nothing to a notification', async () => {
    const [hello, pong, listed] = await talk([
      { id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26' } },
      { method: 'notifications/initialized' },
      { id: 2, method: 'ping' },
      { id: 3, method: 'tools/list' },
    ])
    expect(hello).toMatchObject({
      id: 1,
      result: { protocolVersion: '2025-03-26', serverInfo: { name: 'test', version: '1.0.0' }, instructions: 'Shout first.' },
    })
    expect(pong).toEqual({ jsonrpc: '2.0', id: 2, result: {} })
    expect(listed.result.tools.map((tool: Tool) => tool.name)).toEqual(['shout', 'refuse', 'picture', 'break'])
    expect(listed.result.tools[0]).not.toHaveProperty('run')
  })

  it('speaks its newest version to an agent asking for one it doesn’t know', async () => {
    const [hello] = await talk([{ id: 1, method: 'initialize', params: { protocolVersion: '1999-01-01' } }])
    expect(hello?.result.protocolVersion).toBe(VERSIONS[0])
  })

  it('calls a tool, its text the answer, and what the agent must put right, or a tool that throws, as an error it reads', async () => {
    const [shouted, refused, broke] = await talk([
      { id: 1, method: 'tools/call', params: { name: 'shout', arguments: { words: 'hello' } } },
      { id: 2, method: 'tools/call', params: { name: 'refuse' } },
      { id: 3, method: 'tools/call', params: { name: 'break' } },
    ])
    expect(shouted?.result).toEqual({ content: [{ type: 'text', text: 'HELLO' }] })
    expect(refused?.result).toEqual({ content: [{ type: 'text', text: 'Not like that' }], isError: true })
    expect(broke?.result).toEqual({ content: [{ type: 'text', text: 'It broke' }], isError: true })
  })

  it('answers a tool’s pictures after its text, as MCP’s image content', async () => {
    const [pictured] = await talk([{ id: 1, method: 'tools/call', params: { name: 'picture' } }])
    expect(pictured?.result).toEqual({
      content: [
        { type: 'text', text: 'A dot' },
        { type: 'image', data: 'iVBORw==', mimeType: 'image/png' },
      ],
    })
  })

  it('answers a tool or a method it hasn’t got, and a line that isn’t JSON, with the protocol’s errors', async () => {
    const [noTool, noMethod, notJsonError] = await talk([
      { id: 1, method: 'tools/call', params: { name: 'whisper' } },
      { id: 2, method: 'resources/list' },
      'not json',
    ])
    expect(noTool?.error).toEqual({ code: -32602, message: 'No tool whisper' })
    expect(noMethod?.error).toEqual({ code: -32601, message: 'No method resources/list' })
    expect(notJsonError).toEqual({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Not JSON' } })
  })
})
