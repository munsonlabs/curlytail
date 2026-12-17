import { ownerOf } from '@curlytail/sdk/api'
import { MODULE_NAME, keptPath } from './paths'
import { extensionFiles } from './server/extensionFiles'
import { fetchZipFrom } from './server/fetchedZip'
import { extensionsPublished, extensionsRoutes } from './server/routes'
import type { DevLink, ExtensionsRouter, ExtensionsServerOptions, ExtensionsService, OwnStore } from './types/index'

export type { DevLink, ExtensionsService, KeptExtension, LibraryExtension } from './types/index'

function extensionsService(own: OwnStore): { extensions: ExtensionsService } {
  const filesFor = (context: { store: object }) => extensionFiles(own(context as { store: any }))
  return {
    extensions: {
      devLink: async (context, library) => (await filesFor(context).extensions(library)).find((entry): entry is DevLink => entry.dev !== undefined),
      keep: (context, library, kept) => own(context as { store: any }).oneAtATime(filesFor(context).keep)(ownerOf(library), kept),
      blocksOf: async (context, library) =>
        Object.assign({}, ...(await filesFor(context).extensions(library)).map((entry) => (entry.dev === undefined ? (entry.blocks ?? {}) : {}))),
    },
  }
}

// `fetch` fetches a zip from its address for a page; by default only from a public host, unless the studio's on this machine.
export function extensionsServer({ fetch = fetchZipFrom }: ExtensionsServerOptions = {}) {
  return {
    name: MODULE_NAME,
    routes: (router: ExtensionsRouter) => extensionsRoutes(router, { fetch }),
    published: (router: ExtensionsRouter) => extensionsPublished(router),
    provides: extensionsService,
  }
}

export default extensionsServer()
