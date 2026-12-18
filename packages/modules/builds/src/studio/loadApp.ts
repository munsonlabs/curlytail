import { shareModules } from '@curlytail/core/shared'
import { readAppJson } from '../appJson'
import { previewAt } from '../previewPage'
import type { AppJson, InstalledPages, LoadedApp, Read, StudioEntry } from '../types/index'
import { addStylesheet } from './addStylesheet'
import { importEntry } from './importEntry'

const ENTRY = 'studio/index.js'
const STYLESHEET = 'studio/style.css'

// Fresh each time, never the browser's copy: a new build of the app is what's installed now.
export async function readInstalled(address: string): Promise<Read<{ appJson: AppJson }>> {
  const answer = await fetch(`${address}/app.json`, { cache: 'no-store' }).catch(() => undefined)
  if (!answer) return { problem: `The app at ${address} doesn't answer: check its address, and that it's deployed.` }
  if (!answer.ok) return { problem: `The app at ${address} answered ${answer.status} for its app.json: check its address.` }
  return readAppJson(await answer.json().catch(() => undefined), address)
}

// The pages an install opens, whole: the site's for a library, and each webview's.
export const installedPages = (appJson: AppJson, address: string): InstalledPages => ({
  preview: previewAt(appJson.preview, address),
  webviewPages: Object.fromEntries(Object.entries(appJson.webviews).map(([webview, page]) => [webview, new URL(page, `${address}/`).href])),
})

const isEntry = (entry: unknown): entry is StudioEntry => typeof (entry as StudioEntry | undefined)?.kit === 'object'

async function loadEntry(base: string, appJson: AppJson): Promise<Read<{ entry: StudioEntry }>> {
  shareModules()
  try {
    if (appJson.files.includes(STYLESHEET)) await addStylesheet(`${base}${STYLESHEET}`)
    const { default: entry } = await importEntry(`${base}${ENTRY}`)
    if (!isEntry(entry)) return { problem: `${base}${ENTRY} has no kit: its default export is { kit, samples, widgets }.` }
    return { entry }
  } catch (error) {
    return { problem: `${base}${ENTRY} didn't load: ${(error as Error).message}` }
  }
}

export async function loadAppAt(address: string): Promise<Read<{ app: LoadedApp }>> {
  const read = await readInstalled(address)
  if (read.problem !== undefined) return read
  const { appJson } = read
  if (!appJson.files.includes(ENTRY)) return { problem: `${address}/app.json names no ${ENTRY}: build the app again with its studio entry.` }
  const base = new URL(appJson.base ?? '', `${address}/`).href
  const loaded = await loadEntry(base, appJson)
  if (loaded.problem !== undefined) return loaded
  const { entry } = loaded
  const { id, name, version, label } = appJson
  const lists = { samples: entry.samples ?? [], widgets: entry.widgets ?? [] }
  const { preview, webviewPages } = installedPages(appJson, address)
  return {
    app: { ...entry, ...lists, id, name: entry.name ?? name, address, version, ...(label && { label }), ...(preview && { preview }), webviewPages },
  }
}
