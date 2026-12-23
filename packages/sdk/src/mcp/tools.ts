/** What a tool answers: text, or `{ text, isError }` for what the agent must put right. */
export type McpAnswer = string | { text: string; isError?: boolean }

/** A tool an agent calls: what it's called, what it does, what it takes, and what runs it. */
export interface McpTool {
  name: string
  description: string
  inputSchema: Record<string, unknown>
  run(args: Record<string, unknown>): McpAnswer | Promise<McpAnswer>
}

export interface McpServerOptions {
  /** What the server calls itself, and its version. */
  name: string
  version: string
  /** Read by the agent once, as it connects: what the tools are for and in what order. */
  instructions?: string
  tools: readonly McpTool[]
}

/** A JSON-RPC message, as MCP sends one. */
export interface McpMessage {
  jsonrpc?: '2.0'
  id?: string | number | null
  method?: string
  params?: Record<string, unknown>
  result?: unknown
  error?: { code: number; message: string }
}
