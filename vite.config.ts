import { defineConfig } from 'vite-plus'
import { fmt, lint } from '@munsonlabs/shipkit/vite/shared'

/**
 * Files a test writes and then compares as written, byte for byte (a kit's built manifest, say). Left as they are, or
 * they'd never match.
 */
const writtenByTests: string[] = ['apps/example/packages/kit/src/supports/*.json']

/** The repo's own config: the formatting and lint rules every package shares, from shipkit. */
export default defineConfig({
  fmt: { ...fmt, ignorePatterns: [...(fmt?.ignorePatterns ?? []), ...writtenByTests] },
  lint: { ...lint, ignorePatterns: [...(lint.ignorePatterns ?? []), ...writtenByTests] },
  staged: {
    '*': 'vp check --fix',
  },
  run: {
    tasks: {
      // Everything CI checks but `npm audit`, one after another: `npx vp run verify`. Each step is cached on the files it
      // reads, so a second run replays what nothing has changed since.
      verify: {
        command: [
          'vp check',
          'vp run -r --cache --concurrency-limit 1 test',
          'vp run --cache studio-app#test:loop',
          'vp run --cache example-newsroom#test:loop',
          'vp run --cache test:buildtools',
          'vp run -r --cache build',
          'node buildtools/checks/size.ts packages/core packages/pegboard',
          'node buildtools/checks/stylesheet.ts',
          'node buildtools/checks/bareApp.ts',
          'node buildtools/checks/outsideApp.ts',
          'vp run --cache @curlytail/pegboard#size',
          'node buildtools/checks/packages.ts',
          'node buildtools/checks/studioPackage.ts',
          'node buildtools/checks/agnostic.ts',
          'node buildtools/checks/modules.ts',
          'node buildtools/checks/readmes.ts',
          'vp run -r --cache typecheck',
        ],
      },
    },
  },
})
