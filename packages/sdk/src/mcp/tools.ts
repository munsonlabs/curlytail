/** A picture a tool answers with, as MCP sends one: its bytes in base64, and its type (`image/png`). */
export interface McpImage {
  data: string
  mimeType: string
}

/** What a tool answers: text, or `{ text, isError }` for what the agent must put right, with `images` after the text. */
export type McpAnswer = string | { text: string; isError?: boolean; images?: readonly McpImage[] }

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
