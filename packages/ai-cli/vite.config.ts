import { vueConfig } from '@munsonlabs/shipkit/vite/vue.config'
import pkg from './package.json' with { type: 'json' }

// Curlytail's packages not on npm yet, carried inside the bundle from their own builds: one Curlytail, which an app's
// studio entry is handed as a studio's page hands it its own. Once one's published, its line moves from here to
// package.json's dependencies.
const CARRIED = [
  '@curlytail/ai',
  '@curlytail/builds',
  '@curlytail/core',
  '@curlytail/extensions',
  '@curlytail/releases',
  '@curlytail/sdk',
  '@curlytail/webviews',
]

// What's on npm, installed with it: its dependencies, and its optional peers where they're installed (Playwright, for
// reading a site's pictures, and the video player, which a kit only draws with).
const ON_NPM = [...Object.keys(pkg.dependencies), ...Object.keys(pkg.peerDependencies)]

const base = vueConfig()

const escapeForRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')
const named = (names: string[]) => names.map((name) => new RegExp(`^${escapeForRegExp(name)}(/|$)`))

// Its tests, and the command run from source in the repo (`bin/curlytail-ai.js`), read every package from source; the
// bundle reads each carried package's build.
export default {
  ...base,
  test: { ...base.test, environment: 'node' },
  // Its bundle carries each carried package's build, so those are built first.
  run: { tasks: { build: { command: 'vp pack', dependsOn: CARRIED.map((name) => `${name}#build`) } } },
  pack: {
    entry: { cli: 'src/cli.ts' },
    platform: 'node' as const,
    format: ['es' as const],
    dts: false,
    deps: { alwaysBundle: named(CARRIED), neverBundle: named(ON_NPM) },
    // Not the tsconfig's resolving, whose `workspace-source` condition would carry each package's source in place of its build.
    tsconfig: false,
    outputOptions: { chunkFileNames: 'chunks/[name]-[hash].mjs' },
    // Core's stylesheet, read as text where a widget's drawn (`src/drawing.ts`): no module of the bundle carries it.
    copy: [{ from: '../core/dist/style.css', to: 'dist' }],
  },
}
