import { readFile, writeFile } from 'node:fs/promises'
import { createEditSchema } from '@curlytail/ai/requests'
import { AGENT_INSTRUCTIONS, type AgentTool, type WidgetFiles, kitTools, publicBytes, studioTools } from '@curlytail/ai/node'
import { type NodeApp, loadAppInNode } from '@curlytail/builds/node'
import type { Definition } from '@curlytail/core'
import { isComponent } from '@curlytail/core/definitions'
import { serverHeaders } from '@curlytail/sdk/login'
import pkg from '../package.json' with { type: 'json' }
import { widgetDrawer } from './drawing'
import { serveMcp } from './mcp'
import { buildStudio } from './studioClient'

// A widget's file on this machine, read and written back by `edit_widget` and `curlytail-ai edit`.
export const machineFiles: WidgetFiles = {
  read: (path) => readFile(path, 'utf8').catch(() => undefined),
  write: (path, text) => writeFile(path, text),
}

export async function appOfOption(address: string | undefined): Promise<{ app: NodeApp; problem?: undefined } | { problem: string }> {
  if (!address) return { problem: 'Name the app whose kit it uses: --app, the address of the folder its app.json is in.' }
  return loadAppInNode(address)
}

// The kit's tools, and the studio's beside them when one's named, signed in as this machine: make_live only with `live`.
// A widget is pictured here, in the browser a site is read with.
export function agentTools(app: NodeApp, studioAddress?: string, live = false): AgentTool[] {
  const studio = studioAddress && buildStudio({ base: studioAddress, headers: () => serverHeaders() }, app)
  const componentsOf = studio ? async (library: string) => ((await studio.drafts(library)) as Definition[]).filter(isComponent) : undefined
  const extensionBlocks = studio ? studio.extensionBlocks : undefined
  const draw = widgetDrawer(app)
  return [
    ...kitTools({ kit: app.kit, webviews: app.webviews, samples: app.samples, componentsOf, extensionBlocks, files: machineFiles }),
    ...(studio ? studioTools({ kit: app.kit, webviews: app.webviews, studio, live, publicBytes, draw, samples: app.samples }) : []),
  ]
}

export const serveAgent = (tools: AgentTool[], streams: Parameters<typeof serveMcp>[1]) =>
  serveMcp({ name: 'curlytail-ai', version: pkg.version, instructions: AGENT_INSTRUCTIONS, tools }, streams)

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
