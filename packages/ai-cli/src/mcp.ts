import { createInterface } from 'node:readline'
import { type McpServerOptions, createMcpServer } from '@curlytail/sdk/mcp'

export interface StdioOptions {
  input?: NodeJS.ReadableStream
  output?: NodeJS.WritableStream
}

/**
 * The server on stdin and stdout (or the streams given), a JSON-RPC message a line each way, for an agent that runs it
 * as a command: the sdk's MCP server (`@curlytail/sdk/mcp`), which a studio's API serves over HTTP too. Resolves once
 * its input closes and everything asked has been answered. Nothing else may write to its output: that's the protocol's.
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
