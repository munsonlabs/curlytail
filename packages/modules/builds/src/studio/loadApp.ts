import { shareModules } from '@curlytail/core/shared'
import { readAppJson } from '../appJson'
import { STUDIO_ENTRY, STUDIO_STYLESHEET, appFrom, baseOf, noStudioEntry, webviewPagesOf } from '../installedApp'
import { OPTIONAL_ENTRIES } from '../optionalEntries'
import { previewAt } from '../previewPage'
import type { AppJson, InstalledPages, LoadedApp, OrProblem, LoadedEntry } from '../types/index'
import { addStylesheet } from './addStylesheet'
import { importEntry } from './importEntry'

// Fresh each time, never the browser's copy: a new build of the app is what's installed now.
export async function readInstalled(address: string): Promise<OrProblem<{ appJson: AppJson }>> {
  const answer = await fetch(`${address}/app.json`, { cache: 'no-store' }).catch(() => undefined)
  if (!answer) return { problem: `The app at ${address} doesn't answer: check its address, and that it's deployed.` }
  if (!answer.ok) return { problem: `The app at ${address} answered ${answer.status} for its app.json: check its address.` }
  return readAppJson(await answer.json().catch(() => undefined), address)
}

// The pages an install opens, whole: the site's for a library, and each webview's.
export const installedPages = (appJson: AppJson, address: string): InstalledPages => ({
  preview: previewAt(appJson.preview, address),
  webviewPages: webviewPagesOf(appJson, address),
})

const isEntry = (entry: unknown): entry is LoadedEntry => typeof (entry as LoadedEntry | undefined)?.kit === 'object'

async function loadEntry(base: string, appJson: AppJson): Promise<OrProblem<{ entry: LoadedEntry }>> {
  shareModules(OPTIONAL_ENTRIES)
  try {
    if (appJson.files.includes(STUDIO_STYLESHEET)) await addStylesheet(`${base}${STUDIO_STYLESHEET}`)
    const { default: entry } = await importEntry(`${base}${STUDIO_ENTRY}`)
    if (!isEntry(entry)) return { problem: `${base}${STUDIO_ENTRY} has no kit: its default export is defineStudioEntry({ id, kit, … }).` }
    return { entry }
  } catch (error) {
    return { problem: `${base}${STUDIO_ENTRY} didn't load: ${(error as Error).message}` }
  }
}

export async function loadAppAt(address: string): Promise<OrProblem<{ app: LoadedApp }>> {
  const read = await readInstalled(address)
  if (read.problem !== undefined) return read
  const { appJson } = read
  const problem = noStudioEntry(appJson, address)
  if (problem) return { problem }
  const loaded = await loadEntry(baseOf(address, appJson), appJson)
  if (loaded.problem !== undefined) return loaded
  const preview = previewAt(appJson.preview, address)
  return { app: { ...appFrom(loaded.entry, appJson, address), ...(preview && { preview }) } }
}
