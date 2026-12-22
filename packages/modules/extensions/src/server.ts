import { ownerOf } from '@curlytail/sdk/api'
import { MODULE_NAME, keptPath } from './paths'
import { extensionFiles } from './server/extensionFiles'
import { fetchZipFrom } from './server/fetchedZip'
import { extensionsPublished, extensionsRoutes } from './server/routes'
import type { BlockSpec } from '@curlytail/core'
import type { AskedIn, ExtensionsServerContract } from '@curlytail/sdk/server'
import type { DevLink, ExtensionsRouter, ExtensionsServerOptions, ExtensionsService, OwnStore } from './types/index'

export type { DevLink, ExtensionsService, KeptExtension, LibraryExtension } from './types/index'

function extensionsService(own: OwnStore): { extensions: ExtensionsService } {
  const listFor = (context: AskedIn) => extensionList(own(context))
  return {
    extensions: {
      devLink: async (context, library) => (await listFor(context).extensions(library)).find((entry): entry is DevLink => entry.dev !== undefined),
      keptPaths: async (context, library) =>
        (await filesFor(context).extensions(library)).filter((entry) => entry.dev === undefined).map((entry) => keptPath(entry.id)),
      keep: (context, library, kept) => own(context).oneAtATime(filesFor(context).keep)(ownerOf(library), kept),
      blocksOf: async (context, library) =>
        Object.assign({}, ...(await filesFor(context).extensions(library)).map((entry) => (entry.dev === undefined ? (entry.blocks ?? {}) : {}))),
    } satisfies ExtensionsServerContract<Record<string, BlockSpec>>,
  }
}

// `fetch` fetches a zip from its address for a page; by default only from a public host, unless `onThisMachine`.
export function extensionsServer({ fetch = fetchZipFrom, onThisMachine = false }: ExtensionsServerOptions = {}) {
  return {
    name: MODULE_NAME,
    routes: (router: ExtensionsRouter) => extensionsRoutes(router, { fetch, onThisMachine }),
    published: (router: ExtensionsRouter) => extensionsPublished(router),
    provides: extensionsService,
  }
}

export default extensionsServer()
