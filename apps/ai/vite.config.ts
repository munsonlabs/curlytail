import base from '@munsonlabs/shipkit/vite/vue.config'
import { escapeForRegExp, packagesFromSource } from '../../packages/vite.source.ts'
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
  '@munsonlabs/feedshape',
  '@munsonlabs/ghostwriter',
  '@munsonlabs/mcpline',
  '@munsonlabs/sitereader',
]

// What's on npm, installed with it: its dependencies, and its optional peers where they're installed (Playwright, for
// reading a site's pictures, and the video player, which a kit only draws with).
const ON_NPM = [...Object.keys(pkg.dependencies), ...Object.keys(pkg.peerDependencies)]

const named = (names: string[]) => names.map((name) => new RegExp(`^${escapeForRegExp(name)}(/|$)`))

// Its tests, and the command run from source in the repo (`bin/curlytail-ai.js`), read every package from source; the
// bundle reads each carried package's build.
export default {
  ...base,
  resolve: { alias: packagesFromSource },
  test: { ...base.test, environment: 'node', alias: packagesFromSource },
  // Its bundle carries each carried package's build, so those are built first.
  run: { tasks: { build: { command: 'vp pack', dependsOn: CARRIED.map((name) => `${name}#build`) } } },
  pack: {
    entry: { cli: 'src/cli.ts' },
    platform: 'node' as const,
    format: ['es' as const],
    dts: false,
    deps: { alwaysBundle: named(CARRIED), neverBundle: named(ON_NPM) },
    outputOptions: { chunkFileNames: 'chunks/[name]-[hash].mjs' },
  },
}
