import { rmSync } from 'node:fs'
import { join } from 'node:path'
import { build } from 'vite'
import { studioEntryConfig } from './studioEntry.js'
import { writeAppJson } from './writeAppJson.js'

/**
 * The install in development: the studio entry built into `folder` with a Vite of its own, then again whenever it or
 * anything it imports changes, `app.json` written after each, so its version changes with them. Answers `{ close }`.
 */
export async function devInstall({ root, entry, alias, folder, app, say, warn }) {
  rmSync(folder, { recursive: true, force: true })
  const config = studioEntryConfig({ root, entry, alias, outDir: join(folder, 'studio'), mode: 'development' })
  const watcher = await build({ ...config, build: { ...config.build, watch: {} } })
  watcher.on('event', (event) => {
    if (event.code === 'BUNDLE_END') event.result.close()
    if (event.code === 'ERROR') warn(`the studio entry didn't build: ${event.error.message}`)
    if (event.code === 'END') say(`${app.name} ${writeAppJson(folder, app).version} installed`)
  })
  return { close: () => watcher.close() }
}
