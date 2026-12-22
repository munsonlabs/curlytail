import { createInterface } from 'node:readline'
import type { AgentAnswer, AgentTool } from '@curlytail/ai/node'

export interface McpServerOptions {
  /** What the server calls itself, and its version. */
  name: string
  version: string
  /** Read by the agent once, as it connects: what the tools are for and in what order. */
  instructions?: string
  tools: readonly AgentTool[]
}

export interface StdioOptions {
  input?: NodeJS.ReadableStream
  output?: NodeJS.WritableStream
}

/** A JSON-RPC message, as a line carries it. */
interface Message {
  jsonrpc?: '2.0'
  id?: string | number | null
  method?: string
  params?: Record<string, unknown>
  result?: unknown
  error?: { code: number; message: string }
}

/** The protocol's versions this speaks, the newest first: tools only, the same in each. */
export const VERSIONS = ['2025-06-18', '2025-03-26', '2024-11-05']

const ERRORS = { parse: -32700, method: -32601, params: -32602, internal: -32603 }

class RpcError extends Error {
  constructor(
    readonly code: number,
    message: string,
  ) {
    super(message)
  }
}

const asText = (answer: AgentAnswer) => (typeof answer === 'string' ? { text: answer } : answer)

async function call(tools: readonly AgentTool[], { name, arguments: args = {} }: Record<string, unknown>) {
  const tool = tools.find((each) => each.name === name)
  if (!tool) throw new RpcError(ERRORS.params, `No tool ${String(name)}`)
  try {
    const { text, isError } = asText(await tool.run(args as Record<string, unknown>))
    return { content: [{ type: 'text', text }], ...(isError && { isError }) }
  } catch (error) {
    return { content: [{ type: 'text', text: (error as Error).message }], isError: true }
  }
}

/**
 * An MCP server's answers, one message at a time: `answer(line)` is the line to send back, or nothing for a
 * notification. A tool that throws answers its message as an error the agent reads, not a failed call.
 */
function createMcpServer({ name, version, instructions, tools }: McpServerOptions) {
  const methods: Record<string, (params: Record<string, unknown>) => unknown> = {
    initialize: ({ protocolVersion }) => ({
      protocolVersion: VERSIONS.includes(protocolVersion as string) ? protocolVersion : VERSIONS[0],
      capabilities: { tools: {} },
      serverInfo: { name, version },
      ...(instructions && { instructions }),
    }),
    ping: () => ({}),
    'tools/list': () => ({ tools: tools.map(({ name: tool, description, inputSchema }) => ({ name: tool, description, inputSchema })) }),
    'tools/call': (params) => call(tools, params),
  }

  async function respond(message: Message): Promise<Message | undefined> {
    if (message.id === undefined) return undefined
    const method = methods[message.method ?? '']
    try {
      if (!method) throw new RpcError(ERRORS.method, `No method ${message.method}`)
      return { jsonrpc: '2.0', id: message.id, result: await method(message.params ?? {}) }
    } catch (error) {
      const code = error instanceof RpcError ? error.code : ERRORS.internal
      return { jsonrpc: '2.0', id: message.id, error: { code, message: (error as Error).message } }
    }
  }

  async function answer(line: string): Promise<string | undefined> {
    if (!line.trim()) return undefined
    let message: Message
    try {
      message = JSON.parse(line) as Message
    } catch {
      return JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: ERRORS.parse, message: 'Not JSON' } })
    }
    const answered = await respond(message)
    return answered && JSON.stringify(answered)
  }

  return { answer }
}

/**
 * The server on stdin and stdout (or the streams given), a JSON-RPC message a line each way, for an agent that runs it
 * as a command. Resolves once its input closes and everything asked has been answered. Nothing else may write to its
 * output: that's the protocol's.
 */
export async function serveMcp(options: McpServerOptions, { input = process.stdin, output = process.stdout }: StdioOptions = {}): Promise<void> {
  const { answer } = createMcpServer(options)
  // Only the answers still on their way, each let go once it's sent, so a long session doesn't keep them all.
  const answering = new Set<Promise<void>>()
  const lines = createInterface({ input })
  const send = (sent: string | undefined) => {
    if (sent) output.write(`${sent}\n`)
  }
  lines.on('line', (line) => {
    const answered = answer(line).then(send)
    answering.add(answered)
    void answered.finally(() => answering.delete(answered))
  })
  await new Promise<void>((resolve) => lines.once('close', resolve))
  await Promise.all(answering)
}
