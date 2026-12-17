import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { shareModules } from '@curlytail/core/shared'
import { readAppJson } from '../appJson'
import type { AppJson, NodeApp, Read, StudioEntry } from '../types/index'

const ENTRY = 'studio/index.js'

// Only the studio entry's own scripts are kept, and none whose name climbs out of its folder.
const STUDIO_SCRIPT = /^studio\/(?:[\w-]+\/)*[\w.-]+\.js$/

export const DEFAULT_CACHE = join(tmpdir(), 'curlytail', 'apps')

const loaded = new Map<string, Promise<Read<{ entry: StudioEntry & Pick<NodeApp, 'webviews'> }>>>()

async function fetched(url: string): Promise<Read<{ answer: Response }>> {
  const answer = await fetch(url).catch(() => undefined)
  if (!answer) return { problem: `Nothing answered at ${url}: check the address, and that the app is deployed.` }
  if (!answer.ok) return { problem: `${url} answered ${answer.status}.` }
  return { answer }
}

async function readInstalled(address: string): Promise<Read<{ appJson: AppJson }>> {
  const read = await fetched(`${address}/app.json`)
  if (read.problem !== undefined) return read
  return readAppJson(await read.answer.json().catch(() => undefined), address)
}

// A version's files never change, so one kept is never fetched again.
async function keepScripts(base: string, files: string[], folder: string): Promise<string | undefined> {
  for (const file of files.filter((name) => STUDIO_SCRIPT.test(name) && !name.includes('..'))) {
    const path = join(folder, file)
    if (existsSync(path)) continue
    const read = await fetched(`${base}${file}`)
    if (read.problem !== undefined) return read.problem
    await mkdir(dirname(path), { recursive: true })
    await writeFile(path, await read.answer.text())
  }
  return undefined
}

async function loadEntry(base: string, appJson: AppJson, folder: string): Promise<Read<{ entry: StudioEntry & Pick<NodeApp, 'webviews'> }>> {
  const problem = await keepScripts(base, appJson.files, folder)
  if (problem) return { problem }
  shareModules()
  try {
    const { default: entry } = (await import(/* @vite-ignore */ pathToFileURL(join(folder, ENTRY)).href)) as {
      default?: StudioEntry & Pick<NodeApp, 'webviews'>
    }
    if (typeof entry?.kit?.blocks !== 'object') return { problem: `${base}${ENTRY} has no kit: its default export is defineApp({ id, kit, … }).` }
    return { entry }
  } catch (error) {
    return { problem: `${base}${ENTRY} didn't load: ${(error as Error).message}` }
  }
}

// The app installed at `address`, its studio entry run here with this process's Vue and Curlytail, as a studio's page
// runs it with its own: so what's built here is built with the kit the studio edits with, and no copy of the app's code.
export async function kitFromApp(address: string, { cache = DEFAULT_CACHE }: { cache?: string } = {}): Promise<Read<{ app: NodeApp }>> {
  const at = address.trim().replace(/\/+$/, '')
  const read = await readInstalled(at)
  if (read.problem !== undefined) return read
  const { appJson } = read
  if (!appJson.files.includes(ENTRY)) return { problem: `${at}/app.json names no ${ENTRY}: build the app again with its studio entry.` }
  const base = new URL(appJson.base ?? '', `${at}/`).href
  const folder = join(cache, appJson.id, appJson.version)
  if (!loaded.has(folder)) loaded.set(folder, loadEntry(base, appJson, folder))
  const entry = await loaded.get(folder)!
  if (entry.problem !== undefined) {
    loaded.delete(folder)
    return entry
  }
  const { id, name, version, label } = appJson
  const webviewPages = Object.fromEntries(Object.entries(appJson.webviews).map(([webview, page]) => [webview, new URL(page, `${at}/`).href]))
  const app = { ...entry.entry, samples: entry.entry.samples ?? [], widgets: entry.entry.widgets ?? [] }
  return { app: { ...app, id, name: app.name ?? name, address: at, version, ...(label && { label }), webviewPages } }
}
