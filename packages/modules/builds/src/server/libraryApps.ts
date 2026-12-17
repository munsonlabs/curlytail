import type { KitManifest } from '@curlytail/core'
import { ownerOf, partOf } from '@curlytail/sdk/api'
import { ServerError } from '@curlytail/sdk/server'
import { readAppJson } from '../appJson'
import { appsGiven, editedApp, trimmed } from '../appList'
import type { AppJson, BuildsStore, InstallReader, InstalledApp, LibraryApps } from '../types/index'

const APPS_FILE = 'apps.json'

const KIT_FILE = 'studio/kit.json'

export const baseOf = (address: string, appJson: AppJson) => new URL(appJson.base ?? '', `${trimmed(address)}/`).href

function keptApps(kept: unknown): LibraryApps {
  const read = appsGiven(kept)
  return read.problem === undefined ? read.named : { apps: [] }
}

export function libraryApps(store: BuildsStore, read: InstallReader) {
  const appsOf = async (library: string) => keptApps(await store.library(ownerOf(library)).readJson<unknown>(APPS_FILE, undefined))

  async function everyLibrary(): Promise<Record<string, LibraryApps>> {
    const every = await Promise.all((await store.libraries()).map(async ({ id }) => [id, await appsOf(id)] as const))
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

  return { everyLibrary, appsOf, setApps, installed }
}

// One its app.json lists but that can't be read is a problem, never nothing: what's checked against it would pass unchecked.
export async function kitAt(read: InstallReader, app: InstalledApp): Promise<KitManifest | undefined> {
  if (!app.appJson.files.includes(KIT_FILE)) return undefined
  const url = `${app.base}${KIT_FILE}`
  const text = await read.text(url)
  if (!text) throw new ServerError(`${url} couldn't be read: the app there may be only partly installed.`, 502)
  try {
    return JSON.parse(text) as KitManifest
  } catch {
    throw new ServerError(`${url} isn't JSON: the app there may be only partly installed.`, 502)
  }
}
