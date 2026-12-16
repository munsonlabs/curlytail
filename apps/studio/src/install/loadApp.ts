import { readAppJson } from '@curlytail/builds'
import type { AppJson } from '@curlytail/builds'
import { shareModules } from '@curlytail/core/shared'
import type { Loaded, LoadedApp, StudioEntry } from '../types'
import { addStylesheet } from './addStylesheet'
import { importEntry } from './importEntry'

const ENTRY = 'studio/index.js'
const STYLESHEET = 'studio/style.css'

/** Fresh each time, never the browser's copy: a new build of the app is what's installed now. */
async function readInstalled(address: string): Promise<Loaded<{ appJson: AppJson }>> {
  const answer = await fetch(`${address}/app.json`, { cache: 'no-store' }).catch(() => undefined)
  if (!answer) return { problem: `The app at ${address} doesn't answer: check its address, and that it's deployed.` }
  if (!answer.ok) return { problem: `The app at ${address} answered ${answer.status} for its app.json: check its address.` }
  return readAppJson(await answer.json().catch(() => undefined), address)
}

const isEntry = (entry: unknown): entry is StudioEntry => typeof (entry as StudioEntry | undefined)?.kit === 'object'

async function loadEntry(address: string, appJson: AppJson): Promise<Loaded<{ entry: StudioEntry }>> {
  shareModules()
  try {
    if (appJson.files.includes(STYLESHEET)) await addStylesheet(`${address}/${STYLESHEET}`)
    const { default: entry } = await importEntry(`${address}/${ENTRY}`)
    if (!isEntry(entry)) return { problem: `${address}/${ENTRY} has no kit: its default export is { kit, samples, widgets }.` }
    return { entry }
  } catch (error) {
    return { problem: `${address}/${ENTRY} didn't load: ${(error as Error).message}` }
  }
}

export async function loadAppAt(address: string): Promise<Loaded<{ app: LoadedApp }>> {
  const read = await readInstalled(address)
  if (read.problem !== undefined) return read
  const { appJson } = read
  if (!appJson.files.includes(ENTRY)) return { problem: `${address}/app.json names no ${ENTRY}: build the app again with its studio entry.` }
  const loaded = await loadEntry(address, appJson)
  if (loaded.problem !== undefined) return loaded
  const { kit, samples = [], widgets = [] } = loaded.entry
  return { app: { address, id: appJson.id, name: appJson.name, version: appJson.version, kit, samples, widgets } }
}
