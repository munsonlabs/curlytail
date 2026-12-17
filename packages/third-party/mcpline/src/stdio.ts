import { createInterface } from 'node:readline'
import { createMcpServer } from './server'
import type { McpServerOptions, StdioOptions } from './types'

/**
 * The server on stdin and stdout (or the streams given), a JSON-RPC message a line each way, for an agent that runs it
 * as a command. Resolves once its input closes and everything asked has been answered. Nothing else may write to its
 * output: that's the protocol's.
 */
export async function serveMcp(options: McpServerOptions, { input = process.stdin, output = process.stdout }: StdioOptions = {}): Promise<void> {
  const { answer } = createMcpServer(options)
  const answering: Promise<void>[] = []
  const lines = createInterface({ input })
  const send = (sent: string | undefined) => {
    if (sent) output.write(`${sent}\n`)
  }
  lines.on('line', (line) => answering.push(answer(line).then(send)))
  await new Promise<void>((resolve) => lines.once('close', resolve))
  await Promise.all(answering)
}
