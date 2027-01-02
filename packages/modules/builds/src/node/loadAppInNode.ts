import { createHash } from 'node:crypto'
import { rmSync } from 'node:fs'
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { shareModules } from '@curlytail/core/shared'
import { readAppJson } from '../appJson'
import { STUDIO_ENTRY, STUDIO_STYLESHEET, appFrom, baseOf, noStudioEntry } from '../installedApp'
import { OPTIONAL_ENTRIES } from '../optionalEntries'
import type { AppJson, NodeApp, OrProblem, LoadedEntry } from '../types/index'

// Only the studio entry's own scripts are kept, and none whose name climbs out of its folder.
const STUDIO_SCRIPT = /^studio\/(?:[\w-]+\/)*[\w.-]+\.js$/

let ownFolder: Promise<string> | undefined

// The scripts' folder for this process, made new where only this user can open it, so no file another put in the shared
// temp folder is ever run. It goes when the process ends.
function folderOfThisProcess(): Promise<string> {
  ownFolder ??= mkdtemp(join(tmpdir(), 'curlytail-apps-')).then((folder) => {
    process.once('exit', () => rmSync(folder, { recursive: true, force: true }))
    return folder
  })
  return ownFolder
}

// An app that doesn't answer in this long is taken as not there, so a build doesn't wait on it for good.
const FETCH_TIMEOUT_MS = 10_000

// Kept by where the app is installed too, so an app claiming another's id and version never shares its scripts.
const addressKey = (address: string) => createHash('sha256').update(address).digest('hex').slice(0, 16)

const loaded = new Map<string, Promise<OrProblem<{ entry: LoadedEntry & Pick<NodeApp, 'webviews'> }>>>()

async function fetched(url: string): Promise<OrProblem<{ answer: Response }>> {
  const answer = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) }).catch(() => undefined)
  if (!answer) return { problem: `Nothing answered at ${url}: check the address, and that the app is deployed.` }
  if (!answer.ok) return { problem: `${url} answered ${answer.status}.` }
  return { answer }
}

async function readInstalled(address: string): Promise<OrProblem<{ appJson: AppJson }>> {
  const read = await fetched(`${address}/app.json`)
  if (read.problem !== undefined) return read
  return readAppJson(await read.answer.json().catch(() => undefined), address)
}

// Each is written whatever's there, so a file cut short by a load that failed is never run.
async function keepScripts(base: string, files: string[], folder: string): Promise<string | undefined> {
  for (const file of files.filter((name) => STUDIO_SCRIPT.test(name) && !name.includes('..'))) {
    const path = join(folder, file)
    const read = await fetched(`${base}${file}`)
    if (read.problem !== undefined) return read.problem
    await mkdir(dirname(path), { recursive: true })
    await writeFile(path, await read.answer.text())
  }
  return undefined
}

async function loadEntry(base: string, appJson: AppJson, folder: string): Promise<OrProblem<{ entry: LoadedEntry & Pick<NodeApp, 'webviews'> }>> {
  const problem = await keepScripts(base, appJson.files, folder)
  if (problem) return { problem }
  shareModules(OPTIONAL_ENTRIES)
  try {
    const { default: entry } = (await import(/* @vite-ignore */ pathToFileURL(join(folder, STUDIO_ENTRY)).href)) as {
      default?: LoadedEntry & Pick<NodeApp, 'webviews'>
    }
    if (typeof entry?.kit?.blocks !== 'object')
      return { problem: `${base}${STUDIO_ENTRY} has no kit: its default export is defineStudioEntry({ id, kit, … }).` }
    return { entry }
  } catch (error) {
    return { problem: `${base}${STUDIO_ENTRY} didn't load: ${(error as Error).message}` }
  }
}

// The app installed at `address`, its studio entry run here with this process's Vue and Curlytail, as a studio's page
// runs it with its own: so what's built here is built with the kit the studio edits with, and no copy of the app's code.
export async function loadAppInNode(address: string, { cache }: { cache?: string } = {}): Promise<OrProblem<{ app: NodeApp }>> {
  const at = address.trim().replace(/\/+$/, '')
  const read = await readInstalled(at)
  if (read.problem !== undefined) return read
  const { appJson } = read
  const problem = noStudioEntry(appJson, at)
  if (problem) return { problem }
  const base = baseOf(at, appJson)
  const folder = join(cache ?? (await folderOfThisProcess()), addressKey(at), appJson.id, appJson.version)
  if (!loaded.has(folder)) loaded.set(folder, loadEntry(base, appJson, folder))
  const entry = await loaded.get(folder)!
  if (entry.problem !== undefined) {
    loaded.delete(folder)
    return entry
  }
  const stylesheet = appJson.files.includes(STUDIO_STYLESHEET) ? `${base}${STUDIO_STYLESHEET}` : undefined
  return { app: { ...appFrom(entry.entry, appJson, at), ...(stylesheet && { stylesheet }) } }
}
