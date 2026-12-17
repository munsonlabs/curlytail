/** A JSON Schema, as an object. */
export type JsonSchema = Record<string, unknown>

/** What a tool answers: its text, and whether it's the agent's mistake to put right (a widget that isn't valid, say). */
export type ToolAnswer = string | { text: string; isError?: boolean }

/** One tool: what an agent sees of it, and what runs when it's called with arguments its schema describes. */
export interface Tool {
  name: string
  description: string
  inputSchema: JsonSchema
  run: (args: Record<string, unknown>) => ToolAnswer | Promise<ToolAnswer>
}

export interface McpServerOptions {
  /** What the server calls itself, and its version. */
  name: string
  version: string
  /** Read by the agent once, as it connects: what the tools are for and in what order. */
  instructions?: string
  tools: readonly Tool[]
}

export interface StdioOptions {
  input?: NodeJS.ReadableStream
  output?: NodeJS.WritableStream
}

/** A JSON-RPC message, as a line carries it. */
export interface Message {
  jsonrpc?: '2.0'
  id?: string | number | null
  method?: string
  params?: Record<string, unknown>
  result?: unknown
  error?: { code: number; message: string }
}
