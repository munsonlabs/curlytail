import { mkdir, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { build } from 'vite'
import type { InlineConfig, Plugin } from 'vite'
import { writeKits } from './buildInstall'
import { elementConfig } from './elementBuild'
import { ELEMENT_SCRIPT } from './elementScript'
import { type Kits, kitOf } from './kitOf'
import { readShared } from './readShared'
import { studioEntryConfig } from './studioEntry'
import { takingTurns } from './takingTurns'
import { type InstallPaths, installFrom, missingWebview, pagesIn, webviewConfig } from './webviewPage'
import { type AppJsonFields, writeAppJson } from './writeAppJson'
import type { Resolving } from './resolving'

export interface DevInstall {
  root: string
  entry: string
  element?: string
  webviews?: Record<string, string>
  resolving: Resolving
  folder: string
  places: InstallPaths
  app: AppJsonFields
  say: (line: string) => void
  warn: (line: string) => void
}

interface Watcher {
  on(event: 'event', listener: (event: { code: string; error?: Error; result?: { close(): unknown } }) => void): unknown
  close(): Promise<void> | void
}

interface Part {
  what: string
  config: InlineConfig
  readsKits?: boolean
}

// Settles once its first build is done, calling `built` after that one and every one after it. It takes its `turn` with
// the install's other parts, built in the same process.
async function watchPart({ config }: Part, turn: Plugin, built: () => Promise<void>, failed: (error?: Error) => void): Promise<Watcher> {
  const watcher = (await build({
    ...config,
    plugins: [...(config.plugins ?? []), turn],
    build: { ...config.build, watch: {} },
  })) as unknown as Watcher
  return new Promise((resolve) => {
    let first = true
    watcher.on('event', (event) => {
      if (event.code === 'BUNDLE_END') void event.result?.close()
      if (event.code === 'ERROR') failed(event.error)
      if (event.code !== 'END' && !(first && event.code === 'ERROR')) return
      void built().finally(() => {
        if (first) resolve(watcher)
        first = false
      })
    })
  })
}

// Each part built once, then again on every change to it or what it imports; what its kits can draw worked out again with
// the studio entry, and `app.json` written after each, one at a time: its version changes with them.
export async function devInstall({
  root,
  entry,
  element,
  webviews = {},
  resolving,
  folder,
  places,
  app,
  say,
  warn,
}: DevInstall): Promise<{ close(): Promise<void> }> {
  await rm(folder, { recursive: true, force: true })
  await mkdir(folder, { recursive: true })
  const shared = await readShared(root, resolving)
  const parts: Part[] = [
    {
      what: 'the studio entry',
      config: studioEntryConfig({ root, entry, resolving, outDir: join(folder, 'studio'), mode: 'development' }, shared),
      readsKits: true,
    },
    ...Object.entries(webviews).map(([webview, page]) => ({
      what: `the ${webview} webview`,
      // A page is opened two folders inside the install while it's worked on, `<base>webviews/<id>/`, or at `webviewsBase`.
      config: webviewConfig({
        page: join(root, page),
        outDir: join(folder, 'webviews', webview),
        install: installFrom(webview, '../../', places),
        mode: 'development',
      }),
    })),
    ...(element ? [{ what: 'the element', config: elementConfig({ root, module: element, resolving, outDir: join(folder, 'element') }) }] : []),
  ]
  if (element) await writeFile(join(folder, 'element.js'), ELEMENT_SCRIPT)

  let kits: Kits | undefined
  let writing = Promise.resolve()
  const written = (part: Part) =>
    (writing = writing.then(async () => {
      try {
        if (part.readsKits || !kits) kits = await kitOf({ root, entry, resolving })
        const missing = missingWebview(webviews, kits.webviews)
        if (missing) warn(missing)
        await writeKits(folder, kits)
        const { version } = await writeAppJson(folder, { ...app, webviews: pagesIn('', webviews, places) })
        say(`${app.name} ${version} installed (${part.what} built)`)
      } catch (error) {
        warn(`${part.what} built, but app.json wasn't written: ${(error as Error).message}`)
      }
    }))
  const turn = takingTurns()
  const watchers = await Promise.all(
    parts.map((part) =>
      watchPart(
        part,
        turn(),
        () => written(part),
        (error) => warn(`${part.what} didn't build: ${error?.message}`),
      ),
    ),
  )
  return {
    close: async () => {
      await Promise.allSettled(watchers.map(async (watcher) => await watcher.close()))
    },
  }
}
