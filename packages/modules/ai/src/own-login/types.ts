import type { ServerType } from '@hono/node-server'
import type { Hono } from 'hono'
import type { ProgressFields } from './readAnswer'

/** A JSON Schema, as `claude --json-schema` and `codex --output-schema` take it. */
export type JsonSchema = Record<string, unknown>

/** A message content block of text. */
export interface TextBlock {
  type: 'text'
  text: string
}

/** A message content block holding a picture, in base64. */
export interface ImageBlock {
  type: 'image'
  source: { type: 'base64'; media_type: string; data: string }
}

/** What's asked: a string, or message content blocks (pictures too). */
export type Content = string | (TextBlock | ImageBlock)[]

/** How far an answer has got: thinking, then writing, with the answer's JSON written so far. */
export interface AskProgress {
  stage: 'thinking' | 'writing'
  written?: string
}

/** What `askClaude` and `askCodex` both take. */
export interface AskOptions {
  /** The instructions. */
  system: string
  content: Content
  /** What the answer is held to. */
  schema: JsonSchema
  model?: string
  /** How hard it thinks: `low`, `medium`, `high`, `xhigh` or `max`. */
  effort?: string
  /** The job it's for, as `MODELS` names it (`widgets`, `tweak`…). */
  job?: string
  onProgress?: (progress: AskProgress) => void
}

/** `askClaude`'s options: Claude Code is always told which model, and how hard it thinks. */
export interface AskClaudeOptions extends AskOptions {
  model: string
  effort: string
}

/** `askCodex`'s options: a `model` left out is the login's default. */
export type AskCodexOptions = AskOptions

/**
 * A route's handler, from the request's JSON body to its answer. The body is `any`: it's whatever the page sent, and
 * the handler says what it expects.
 */
export type JsonHandler = (body: any, signal: AbortSignal, progress: (fields: ProgressFields) => void) => unknown

/** Routes by their path: `{ '/api/ask': (body, signal) => answer }`. */
export type JsonHandlers = Record<string, JsonHandler>

export interface JsonRoutesOptions {
  /** The biggest body taken, 1 MB by default. */
  maxBodyBytes?: number
  /** What a logged error starts with, `curlytail-ai` by default. */
  label?: string
}

export interface ServeLocalOptions {
  /** Any Hono app: its env, its routes and its base path are its own. */
  app: Hono<any, any, any>
  /** 4317 by default; 0 for any free port. */
  port?: number
  /** A random one by default. */
  token?: string
  /** The sites it answers; every site when empty. */
  origins?: string[]
  /** What `GET /api/ping` answers besides `ok: true`. */
  ping?: Record<string, unknown> | (() => Record<string, unknown>)
}

/** A server `serveLocal` started. */
export interface LocalServer {
  server: ServerType
  url: string
  token: string
}

export interface OpenTunnelOptions {
  /** How long cloudflared gets to give an address, in ms: 30s by default. */
  timeout?: number
  /** Hears an open tunnel stop by itself, with cloudflared's exit code. */
  onStop?: (code: number | null) => void
  /** Hears that cloudflared is being fetched through npx. */
  onFetch?: () => void
}

/** An open tunnel: its public address, and how to close it. */
export interface Tunnel {
  url: string
  close: () => void
}
