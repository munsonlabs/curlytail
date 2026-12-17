import { shareModules } from '@curlytail/core/shared'
import { readAppJson } from '../appJson'
import { STUDIO_ENTRY, appFrom, baseOf, noStudioEntry } from '../installedApp'
import type { AppJson, LoadedApp, Read, StudioEntry } from '../types/index'
import { addStylesheet } from './addStylesheet'
import { importEntry } from './importEntry'

const STYLESHEET = 'studio/style.css'

// Fresh each time, never the browser's copy: a new build of the app is what's installed now.
export async function readInstalled(address: string): Promise<Read<{ appJson: AppJson }>> {
  const answer = await fetch(`${address}/app.json`, { cache: 'no-store' }).catch(() => undefined)
  if (!answer) return { problem: `The app at ${address} doesn't answer: check its address, and that it's deployed.` }
  if (!answer.ok) return { problem: `The app at ${address} answered ${answer.status} for its app.json: check its address.` }
  return readAppJson(await answer.json().catch(() => undefined), address)
}

const isEntry = (entry: unknown): entry is StudioEntry => typeof (entry as StudioEntry | undefined)?.kit === 'object'

async function loadEntry(base: string, appJson: AppJson): Promise<Read<{ entry: StudioEntry }>> {
  shareModules()
  try {
    if (appJson.files.includes(STYLESHEET)) await addStylesheet(`${base}${STYLESHEET}`)
    const { default: entry } = await importEntry(`${base}${STUDIO_ENTRY}`)
    if (!isEntry(entry)) return { problem: `${base}${STUDIO_ENTRY} has no kit: its default export is defineApp({ id, kit, … }).` }
    return { entry }
  } catch (error) {
    return { problem: `${base}${STUDIO_ENTRY} didn't load: ${(error as Error).message}` }
  }
}

export async function loadAppAt(address: string): Promise<Read<{ app: LoadedApp }>> {
  const read = await readInstalled(address)
  if (read.problem !== undefined) return read
  const { appJson } = read
  const problem = noStudioEntry(appJson, address)
  if (problem) return { problem }
  const loaded = await loadEntry(baseOf(address, appJson), appJson)
  if (loaded.problem !== undefined) return loaded
  return { app: appFrom(loaded.entry, appJson, address) }
}
