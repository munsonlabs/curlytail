#!/usr/bin/env node
// A fresh app with core and Vue alone builds: nothing it imports of core's main entry, or of its stylesheet, asks for
// one of core's optional peers, which such an app hasn't installed. Run after a build, as the app reads core's dist.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { build } from 'vite'
import type { Plugin } from 'vite'
import { report, stop } from '../script.ts'

const CORE = 'packages/core'
const APP = 'node_modules/.cache/bare-app'

const manifest = JSON.parse(readFileSync(join(CORE, 'package.json'), 'utf8')) as {
  peerDependenciesMeta?: Record<string, { optional?: boolean }>
}
const optionalPeers = Object.entries(manifest.peerDependenciesMeta ?? {})
  .filter(([, meta]) => meta.optional)
  .map(([name]) => name)

// The repo has them installed for its own tests, so each one asked for is noted and left out, as if it weren't.
const notInstalled = (asked: string[]): Plugin => ({
  name: 'optional-peers-not-installed',
  enforce: 'pre',
  resolveId(id, importer) {
    if (!optionalPeers.some((name) => id === name || id.startsWith(`${name}/`))) return null
    asked.push(`${id}, from ${importer ?? 'the app'}`)
    return { id, external: true }
  },
})

if (!existsSync(join(CORE, 'dist/index.mjs'))) stop('Core isn’t built: run npm run build first.')

rmSync(APP, { recursive: true, force: true })
mkdirSync(APP, { recursive: true })
writeFileSync(join(APP, 'index.html'), '<!doctype html><div id="app"></div><script type="module" src="./main.js"></script>\n')
writeFileSync(
  join(APP, 'main.js'),
  `import { createApp, h } from 'vue'
import { Widget, createKit, createLibraryLoader } from '@curlytail/core'
import '@curlytail/core/style.css'

const kit = createKit()
const loader = createLibraryLoader(kit, 'https://example.com/index.json')
const definition = { version: 2, id: 'card', root: { id: 'words', type: 'Text', props: { text: 'Hello' } } }
createApp({ render: () => h(Widget, { kit, definition, data: {} }) }).mount('#app')
void loader
`,
)

const asked: string[] = []
const problems: string[] = []
try {
  await build({ root: APP, logLevel: 'silent', configFile: false, plugins: [notInstalled(asked)], build: { outDir: 'dist' } })
} catch (error) {
  problems.push(`It didn't build: ${(error as Error).message}`)
}
problems.push(...asked.map((peer) => `It asked for ${peer}, an optional peer an app drawing none of its blocks hasn't got`))
rmSync(APP, { recursive: true, force: true })

report(problems, {
  failed: 'A fresh app with core and Vue alone doesn’t build',
  passed: `A fresh app with core and Vue alone builds, asking for none of ${optionalPeers.join(' or ')}.`,
})
