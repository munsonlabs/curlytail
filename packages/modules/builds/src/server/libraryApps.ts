import type { KitManifest } from '@curlytail/core'
import { ownerOf, partOf } from '@curlytail/sdk/api'
import { ServerError } from '@curlytail/sdk/server'
import { readAppJson } from '../appJson'
import { appsGiven, editedApp, trimmed } from '../appList'
import { baseOf } from '../installedApp'
import type { ModuleServices, SharingServerContract } from '@curlytail/sdk/server'
import type { BuildsStore, InstallReader, InstalledApp, LibraryApps, Running, RunningWhat } from '../types/index'

const APPS_FILE = 'apps.json'

const kitFile = (webview?: string) => (webview ? `webviews/${webview}/kit.json` : 'studio/kit.json')

function keptApps(kept: unknown): LibraryApps {
  const read = appsGiven(kept)
  return read.problem === undefined ? read.named : { apps: [] }
}

export function sharingIn({ service }: ModuleServices): SharingServerContract {
  const sharing = service<SharingServerContract>('sharing')
  if (!sharing) throw new Error('[curlytail] builds lists libraries through the sharing service its host offers: this host offers none.')
  return sharing
}

export function libraryApps(store: BuildsStore, read: InstallReader, sharing: SharingServerContract) {
  const appsOf = async (library: string) => keptApps(await store.library(ownerOf(library)).readJson<unknown>(APPS_FILE, undefined))

  async function everyLibrary(): Promise<Record<string, LibraryApps>> {
    const every = await Promise.all((await sharing.libraries({ store })).map(async ({ id }) => [id, await appsOf(id)] as const))
    return Object.fromEntries(every.filter(([, named]) => named.apps.length))
  }

  async function setApps(library: string, given: unknown): Promise<LibraryApps> {
    if (partOf(library)) throw new ServerError(`${library} is a webview's library: it has ${ownerOf(library)}'s apps.`)
    const tidied = appsGiven(given)
    if (tidied.problem !== undefined) throw new ServerError(tidied.problem)
    await store.library(library).writeJson(APPS_FILE, tidied.named)
    return tidied.named
  }

  async function installed(library: string, which?: string): Promise<InstalledApp | undefined> {
    const named = await appsOf(library)
    const app = which === undefined ? editedApp(named) : named.apps.find((one) => one.name === which)
    if (!app) return undefined
    const json = await read.json(`${app.address}/app.json`).catch((error: Error) => {
      throw new ServerError(`${app.name}'s app, at ${app.address}, couldn't be read: ${error.message}.`, 502)
    })
    const manifest = readAppJson(json, app.address)
    if (manifest.problem !== undefined) throw new ServerError(manifest.problem, 502)
    const { appJson } = manifest
    return { ...app, version: appJson.version, base: baseOf(app.address, appJson), appJson }
  }

  // A library runs a build installed at one of its apps' addresses, or, by `app`, any build of that app, wherever it's
  // installed: each app.json is read to tell, and a library none of whose could be read is `unread`.
  async function running({ address, app }: RunningWhat): Promise<Running> {
    const every = Object.entries(await everyLibrary())
    if (address !== undefined) {
      const at = trimmed(address)
      return { libraries: every.filter(([, named]) => named.apps.some((one) => one.address === at)).map(([id]) => id), unread: [] }
    }
    const answers = await Promise.all(every.map(async ([id, named]) => [id, await Promise.all(named.apps.map((one) => idAt(one.address)))] as const))
    return {
      libraries: answers.filter(([, ids]) => ids.includes(app)).map(([id]) => id),
      unread: answers.filter(([, ids]) => !ids.includes(app) && ids.includes(undefined)).map(([id]) => id),
    }
  }

  const idAt = (address: string) =>
    read.json(`${address}/app.json`).then(
      (json) => {
        const manifest = readAppJson(json, address)
        return manifest.problem === undefined ? manifest.appJson.id : undefined
      },
      () => undefined,
    )

  return { everyLibrary, appsOf, setApps, installed, running }
}

// One its app.json lists but that can't be read is a problem, never nothing: what's checked against it would pass unchecked.
export async function kitAt(read: InstallReader, app: InstalledApp, webview?: string): Promise<KitManifest | undefined> {
  if (!app.appJson.files.includes(kitFile(webview))) return undefined
  const url = `${app.base}${kitFile(webview)}`
  const text = await read.text(url)
  if (!text) throw new ServerError(`${url} couldn't be read: the app there may be only partly installed.`, 502)
  try {
    return JSON.parse(text) as KitManifest
  } catch {
    throw new ServerError(`${url} isn't JSON: the app there may be only partly installed.`, 502)
  }
}
