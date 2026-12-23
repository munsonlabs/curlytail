import { allModules } from '@curlytail/studio/modules'
import ai from '@curlytail/studio/modules/ai/server'
import builds from '@curlytail/studio/modules/builds/server'
import extensions from '@curlytail/studio/modules/extensions/server'
import inspector from '@curlytail/studio/modules/inspector/server'
import layouts from '@curlytail/studio/modules/layouts/server'
import releases from '@curlytail/studio/modules/releases/server'
import webviews from '@curlytail/studio/modules/webviews/server'
import { type ServerModule, createHandler, memoryStorage } from '@curlytail/studio/server'

export const serverParts: readonly ServerModule[] = [ai, builds, extensions, inspector, layouts, releases, webviews]

export const moduleNames = allModules.map((module) => module.name)

// What an app lists leaving `left` out: the studio part of every other module for its pages, the server part for its API.
export const everyModuleBut = (left: string) => ({
  pages: allModules.filter((module) => module.name !== left),
  api: serverParts.filter((module) => module.name !== left),
})

// The studio's API with every module but `left`, everyone let in as an admin, its libraries kept in memory.
export function apiWithout(left: string) {
  const storage = memoryStorage()
  const handler = createHandler({ auth: () => true, modules: everyModuleBut(left).api })
  const answer = async (request: Request) => (await handler.fetch(request, { storage })) ?? new Response('Not the API’s.', { status: 404 })
  const send = (method: string, path: string, body?: unknown) =>
    answer(
      new Request(`https://studio.example.com${path}`, {
        method,
        headers: { 'content-type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
    )
  return { routes: handler.routes(), answer, send }
}
