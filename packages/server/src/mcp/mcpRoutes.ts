import { type McpMessage, type McpTool, createMcpServer, notJsonError } from '@curlytail/sdk/mcp'
import { knownLibrary } from '@curlytail/sdk/server'
import { roleHere } from '../access/check'
import { json } from '../answers'
import { PATHS } from '@curlytail/sdk/api'
import type { Router } from '../router'
import { moduleStore } from '../store/moduleStore'
import type { ModuleServices } from '@curlytail/sdk/server'
import type { RouteContext, ServerModule } from '../types/index'

// What an agent connects to over MCP (Streamable HTTP): each module's tools, made for the request as the person its
// token names, `/mcp/<library>` for one library's. Each message is a POST, answered as JSON; the server sends nothing
// of its own, so a GET has no stream to open.

const SERVER = { name: 'curlytail-studio', version: '1.0.0' }

async function readMessages(request: Request): Promise<McpMessage | McpMessage[] | undefined> {
  try {
    return (await request.json()) as McpMessage | McpMessage[]
  } catch {
    return undefined
  }
}

async function toolsFor(modules: readonly ServerModule[], services: ModuleServices, context: RouteContext, origin: string): Promise<McpTool[]> {
  const role = await roleHere(context)
  const made: McpTool[] = []
  for (const { name, mcp } of modules) {
    const store = moduleStore(context.storage, context.store, name, context.access)
    made.push(...((await mcp?.tools({ ...context, role, store, origin }, services)) ?? []))
  }
  return made
}

export function mcpRoutes(router: Router, modules: readonly ServerModule[], services: ModuleServices) {
  const offering = modules.filter((module) => module.mcp)
  const instructions = offering.flatMap(({ mcp }) => (mcp!.instructions ? [mcp!.instructions] : [])).join('\n\n')

  async function answer(request: Request, context: RouteContext): Promise<Response> {
    const read = await readMessages(request)
    if (read === undefined) return json(notJsonError(), 400)
    // Only listing or calling a tool needs them: connecting answers without reaching a library's app.
    const needsTools = [read].flat().some((message) => message?.method?.startsWith('tools/'))
    const tools = needsTools ? await toolsFor(offering, services, context, new URL(request.url).origin) : []
    const server = createMcpServer({ ...SERVER, instructions, tools })
    const answered = Array.isArray(read) ? (await Promise.all(read.map(server.respond))).filter(Boolean) : await server.respond(read)
    // Only notifications: there's nothing to answer them with.
    if (!answered || (Array.isArray(answered) && !answered.length)) return new Response(null, { status: 202 })
    return json(answered)
  }

  // A library that's here, by its id, as every library route takes one: another name would be let in at the person's
  // role across the studio, and could name another library's folder.
  async function answerForLibrary(request: Request, context: RouteContext): Promise<Response> {
    await knownLibrary(context)
    return answer(request, context)
  }

  router.post(PATHS.mcp, answer, 'viewer')
  router.post(PATHS.libraryMcp, answerForLibrary, 'viewer')
  const noStream = async () => new Response(null, { status: 405, headers: { allow: 'POST' } })
  for (const path of [PATHS.mcp, PATHS.libraryMcp]) {
    router.get(path, noStream)
    router.delete(path, noStream, 'viewer')
  }
}
