import { mkdir, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { build } from 'vite'
import type { Alias } from 'vite'
import { readShared } from './sharedModules'
import { studioEntryConfig } from './studioEntry'
import { type AppJsonFields, writeAppJson } from './writeAppJson'

export interface DevInstall {
  root: string
  entry: string
  alias: Alias[]
  folder: string
  app: AppJsonFields
  say: (line: string) => void
  warn: (line: string) => void
}

interface Watcher {
  on(event: 'event', listener: (event: { code: string; error?: Error; result?: { close(): unknown } }) => void): unknown
  close(): Promise<void> | void
}

// Built once, then again on every change to it or what it imports, `app.json` written after each: its version changes with them.
export async function devInstall({ root, entry, alias, folder, app, say, warn }: DevInstall): Promise<{ close(): Promise<void> }> {
  await rm(folder, { recursive: true, force: true })
  await mkdir(folder, { recursive: true })
  const shared = await readShared({ root, resolve: { alias } })
  const config = studioEntryConfig({ root, entry, alias, outDir: join(folder, 'studio'), mode: 'development' }, shared)
  const watcher = (await build({ ...config, build: { ...config.build, watch: {} } })) as unknown as Watcher
  watcher.on('event', (event) => {
    if (event.code === 'BUNDLE_END') void event.result?.close()
    if (event.code === 'ERROR') warn(`the studio entry didn't build: ${event.error?.message}`)
    if (event.code !== 'END') return
    writeAppJson(folder, app).then(
      ({ version }) => say(`${app.name} ${version} installed`),
      (error: Error) => warn(`app.json wasn't written: ${error.message}`),
    )
  })
  return { close: async () => await watcher.close() }
}
