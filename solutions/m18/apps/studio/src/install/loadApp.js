import { readAppJson } from '@curlytail/builds'
import { shareModules } from '@curlytail/core/shared'
import { importEntry } from './importEntry.js'

const ENTRY = 'studio/index.js'
const STYLESHEET = 'studio/style.css'

/** Fresh each time, never the browser's copy: a new build of the app is what's installed now. */
async function readInstalled(address) {
  const answer = await fetch(`${address}/app.json`, { cache: 'no-store' }).catch(() => undefined)
  if (!answer) return { problem: `The app at ${address} doesn't answer: check its address, and that it's deployed.` }
  if (!answer.ok) return { problem: `The app at ${address} answered ${answer.status} for its app.json: check its address.` }
  return readAppJson(await answer.json().catch(() => undefined), address)
}

function addStylesheet(href) {
  if (!document.querySelector(`link[href="${href}"]`)) document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href }))
}

/** The kit's studio entry, run with this page's own Vue and Curlytail. */
async function loadEntry(address, files) {
  shareModules()
  if (files.includes(STYLESHEET)) addStylesheet(`${address}/${STYLESHEET}`)
  try {
    const { default: entry } = await importEntry(`${address}/${ENTRY}`)
    if (typeof entry?.kit !== 'object') return { problem: `${address}/${ENTRY} has no kit: its default export is { kit, samples, widgets }.` }
    return { entry }
  } catch (error) {
    return { problem: `${address}/${ENTRY} didn't load: ${error.message}` }
  }
}

/**
 * The app installed at `address` (the folder holding its `app.json`): `{ app: { address, id, name, version, kit,
 * samples, widgets } }`, or `{ problem }`, a sentence saying why not. Never throws.
 */
export async function loadAppAt(address) {
  const read = await readInstalled(address)
  if (read.problem) return read
  const { appJson } = read
  if (!appJson.files.includes(ENTRY)) return { problem: `${address}/app.json names no ${ENTRY}: build the app again with its studio entry.` }
  const loaded = await loadEntry(address, appJson.files)
  if (loaded.problem) return loaded
  const { kit, samples = [], widgets = [] } = loaded.entry
  return { app: { address, id: appJson.id, name: appJson.name, version: appJson.version, kit, samples, widgets } }
}
