import { readFile } from 'node:fs/promises'
import { type Tool, serveMcp } from '@munsonlabs/mcpline'
import { createEditSchema } from '@curlytail/ai/requests'
import { kitTools, studioTools } from '@curlytail/ai/node'
import { type NodeApp, kitFromApp } from '@curlytail/builds/node'
import type { Definition } from '@curlytail/core'
import { isComponent } from '@curlytail/core/editing'
import { serverHeaders } from '@curlytail/sdk/login'
import pkg from '../package.json' with { type: 'json' }
import { buildStudio } from './studioClient'

const INSTRUCTIONS =
  "Curlytail widgets are JSON drawn by an app's kit. Read describe_kit first; check a widget with validate_widget and change one with edit_widget. With a studio: list_drafts, save_draft, then publish (to Preview), and make_live where it's allowed."

export async function appOfOption(address: string | undefined): Promise<{ app: NodeApp; problem?: undefined } | { problem: string }> {
  if (!address) return { problem: 'Name the app whose kit it uses: --app, the address of the folder its app.json is in.' }
  return kitFromApp(address)
}

// The kit's tools, and the studio's beside them when one's named, signed in as this machine: make_live only with `live`.
export function agentTools(app: NodeApp, studioAddress?: string, live = false): Tool[] {
  const studio = studioAddress && buildStudio({ base: studioAddress, headers: () => serverHeaders() }, app)
  const componentsOf = studio ? async (library: string) => ((await studio.drafts(library)) as Definition[]).filter(isComponent) : undefined
  return [...kitTools({ kit: app.kit, samples: app.samples, componentsOf }), ...(studio ? studioTools({ kit: app.kit, studio, live }) : [])]
}

export const serveAgent = (tools: Tool[], streams: Parameters<typeof serveMcp>[1]) =>
  serveMcp({ name: 'curlytail-ai', version: pkg.version, instructions: INSTRUCTIONS, tools }, streams)

export const editSchema = (app: NodeApp) => JSON.stringify(createEditSchema(app.kit), null, 2)

async function textOf(path: string, stdin: NodeJS.ReadableStream) {
  if (path !== '-') return readFile(path, 'utf8').catch(() => undefined)
  let text = ''
  for await (const chunk of stdin) text += String(chunk)
  return text
}

// A file's JSON, or stdin's for `-`; or why it couldn't be read.
export async function readJson(path: string, stdin: NodeJS.ReadableStream): Promise<{ json: unknown; problem?: undefined } | { problem: string }> {
  const where = path === '-' ? 'What came on stdin' : path
  const text = await textOf(path, stdin)
  if (text === undefined) return { problem: `${where} couldn't be read.` }
  try {
    return { json: JSON.parse(text) }
  } catch {
    return { problem: `${where} isn't JSON.` }
  }
}
