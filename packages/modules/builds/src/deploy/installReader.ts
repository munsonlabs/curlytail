import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

export type ReadInstall = (path: string) => Promise<unknown>

const fromFolder =
  (folder: string): ReadInstall =>
  async (path) => {
    const text = await readFile(join(folder, ...path.split('/')), 'utf8').catch(() => undefined)
    if (text === undefined) throw new Error(`${folder} has no ${path}: build the app first`)
    return JSON.parse(text)
  }

const fromAddress =
  (address: string): ReadInstall =>
  async (path) => {
    const url = new URL(path, address.endsWith('/') ? address : `${address}/`)
    const answer = await fetch(url).catch((error: Error) => {
      throw new Error(`The install at ${address} couldn't be read: ${error.message}`)
    })
    if (!answer.ok) throw new Error(`The install at ${address} answered ${answer.status} for ${path}`)
    return answer.json()
  }

// A build on this machine (`folder`), or one already uploaded that a deploy is about to switch to (`from`, its address).
export function installReader({ folder, from }: { folder?: string; from?: string }): ReadInstall {
  if (folder) return fromFolder(folder)
  if (from) return fromAddress(from)
  throw new Error('[curlytail] checkInstall needs the install: its folder, or its address (from).')
}
