import { bodyOf, knownLibrary } from '@curlytail/sdk/server'
import type { SharingServerContract } from '@curlytail/sdk/server'
import type { BuildsRouter, BuildsStore, InstallReader, ReadLibraryApp, ReadLibraryApps } from '../types/index'
import { libraryApps } from './libraryApps'

type Apps = ReturnType<typeof libraryApps>

async function installedAnswer(apps: Apps, library: string, name: string): Promise<Omit<ReadLibraryApp, 'name' | 'address'>> {
  try {
    const app = await apps.installed(library, name)
    return { installed: app ? { version: app.version, base: app.base, appJson: app.appJson } : null }
  } catch (error) {
    return { installed: null, problem: (error as Error).message }
  }
}

async function libraryAppsAnswer(apps: Apps, library: string): Promise<ReadLibraryApps> {
  const { apps: named, edit } = await apps.appsOf(library)
  const read = await Promise.all(named.map(async (app) => ({ ...app, ...(await installedAnswer(apps, library, app.name)) })))
  return { apps: read, ...(edit && { edit }) }
}

interface Given {
  read: InstallReader
  sharing: SharingServerContract
  suggested?: string
}

export function buildsRoutes(router: BuildsRouter, { read, sharing, suggested }: Given) {
  const appsFor = (store: BuildsStore) => libraryApps(store, read, sharing)

  router.get('/libraries', async (_request, { store }) =>
    Response.json({ apps: await appsFor(store).everyLibrary(), ...(suggested && { suggested }) }),
  )
  router.get('/libraries/:library', async (_request, context) =>
    Response.json(await libraryAppsAnswer(appsFor(context.store), await knownLibrary(context))),
  )
  router.put('/libraries/:library', async (request, context) => {
    const library = await knownLibrary(context)
    const apps = appsFor(context.store)
    await apps.setApps(library, await bodyOf(request))
    return Response.json(await libraryAppsAnswer(apps, library))
  })
}
