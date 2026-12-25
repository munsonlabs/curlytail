import { computed, shallowRef, watch } from 'vue'
import type { IndexCache, Kit, LibraryLoader } from '@curlytail/core'
import type { Channel } from '@curlytail/sdk/api'
import { createChannelLoader } from './loaders'

// What a page reads of the install beside it: the `app.json` an app's build writes.
export interface InstalledAppJson {
  studio?: string
  version?: string
  label?: string
  webviews?: Record<string, string>
}

export interface Drift {
  made: string
  installed: string
  library: string
}

declare global {
  var curlytailApp: InstalledAppJson | undefined
}

// Kept on the window once it's read, by the page or the app's own loader: nothing on a page that didn't say.
export const installedApp = (): InstalledAppJson | undefined => globalThis.curlytailApp

export async function installAt(address: string): Promise<InstalledAppJson> {
  const at = new URL(address.replace(/\/?$/, '/'), globalThis.location?.href)
  const answer = await fetch(new URL('app.json', at))
  if (!answer.ok) throw new Error(`No app is installed at ${at.href}: its app.json answered ${answer.status}.`)
  return (await answer.json()) as InstalledAppJson
}

const reading = new Map<string, Promise<InstalledAppJson>>()

// One read at a time for each address, so a page can start it before it knows its library and the reader waits for it.
export function readInstall(address: string): Promise<InstalledAppJson> {
  const at = new URL(address.replace(/\/?$/, '/'), globalThis.location?.href).href
  let read = reading.get(at)
  if (!read) {
    read = installAt(at)
      .then((app) => (globalThis.curlytailApp = app))
      .finally(() => reading.delete(at))
    reading.set(at, read)
  }
  return read
}

// Another studio, named on the page's address (`?published=`), is taken only in a development build: a built page
// reads from the one its install names, so no link can point a publisher's page at someone else's studio.
export function studioAsked(search: string, development = !!import.meta.env?.DEV): string | undefined {
  const asked = development ? new URLSearchParams(search).get('published') : undefined
  return asked ? asked.replace(/\/+$/, '') : undefined
}

export interface InstalledOptions {
  // The install beside the page (`curlytail/`), read first when nothing's read it yet.
  install?: string
  search?: string
  // The app's own name for the library (a publication's code, say), else `fallback`.
  library?: () => Promise<string | undefined> | string | undefined
  fallback?: string
  development?: boolean
}

export interface InstalledWhere {
  base: string
  library: string
  channel: Channel
}

// A page the app's own tools are on (`?preview`) may try another library or Preview (`?library=`, `?channel=preview`).
export async function installedSettings({
  install,
  search = globalThis.location?.search ?? '',
  library = () => undefined,
  fallback,
  development,
}: InstalledOptions = {}): Promise<InstalledWhere> {
  if (install && !installedApp()) await readInstall(install)
  const asked = new URLSearchParams(search)
  const trying = asked.has('preview')
  const tried = (name: string) => (trying && asked.get(name)) || undefined
  const base = studioAsked(search, development) ?? installedApp()?.studio
  if (!base) throw new Error('No studio to read the library from: the install beside the page names none (its app.json’s studio).')
  const named =
    tried('library') ||
    (await Promise.resolve()
      .then(library)
      .catch(() => undefined)) ||
    fallback
  if (!named) throw new Error('No library to draw: the app named none, and there’s no fallback.')
  return { base: base.replace(/\/+$/, ''), library: named, channel: tried('channel') === 'preview' ? 'preview' : 'live' }
}

// Both by what people call them (their labels, else their versions), told apart by their versions when called the same.
export function driftOf(install: InstalledAppJson | undefined, index: { build?: string; buildLabel?: string } | undefined) {
  if (!install?.version || !index?.build || index.build === install.version) return undefined
  const made = index.buildLabel ?? index.build
  const installed = install.label ?? install.version
  if (made !== installed) return { made, installed }
  return { made: `${made} (${index.build.slice(0, 7)})`, installed: `${installed} (${install.version.slice(0, 7)})` }
}

// Said in the console and to the page as it starts and ends (`curlytail:drift`, `null` once it's gone), so a page
// showing it can take it down: the index kept from the last visit draws first, and a newer release may end it.
function sayDrift(found: Omit<Drift, 'library'> | undefined, library: string) {
  if (found) console.warn(`Curlytail: what's live of ${library} was made for app version ${found.made}; ${found.installed} is installed here.`)
  globalThis.dispatchEvent?.(new CustomEvent<Drift | null>('curlytail:drift', { detail: found ? { ...found, library } : null }))
}

// The last visit's index, for a page opened again to draw at once; nothing where the page has no storage, or refuses it.
const pageStorage: IndexCache = {
  getItem: (key) => {
    try {
      return globalThis.localStorage?.getItem(key) ?? null
    } catch {
      return null
    }
  },
  setItem: (key, text) => {
    try {
      globalThis.localStorage?.setItem(key, text)
    } catch {
      // A full or refused storage only means the next visit waits for the server.
    }
  },
}

// The library a page draws with, from the studio its install names. Until it's known which, there's the kit as it is.
export function useInstalledLibrary(kit: Kit, options?: InstalledOptions) {
  const loader = shallowRef<LibraryLoader>()
  const failed = shallowRef<Error>()
  let library = ''
  // Made now, in the caller's scope, so it stops with the page: one made once the library's known never would.
  watch(
    () => loader.value && driftOf(installedApp(), loader.value.index.value as { build?: string; buildLabel?: string } | undefined),
    (drift, before) => (drift || before) && sayDrift(drift, library),
  )
  const loading = installedSettings(options).then((where) => {
    library = where.library
    loader.value = createChannelLoader(kit, { ...where, cache: pageStorage })
    return loader.value
  })
  const ready = loading.then((made) => made.ready)
  ready.catch((why: Error) => {
    console.error('Curlytail: the library could not be loaded', why)
    failed.value = why
  })
  return {
    library: loader,
    kit: computed(() => loader.value?.kit.value ?? kit),
    definitions: computed(() => loader.value?.definitions.value ?? []),
    layouts: computed(() => loader.value?.layouts.value ?? []),
    ready,
    failed,
    load: async (id: string) => (await loading).load(id),
    loadFor: async (data: unknown) => (await loading).loadFor(data),
    warm: async (items?: readonly unknown[]) => (await loading).warm(items),
    loadLayouts: async () => (await loading).loadLayouts(),
  }
}
