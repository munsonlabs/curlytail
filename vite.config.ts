import { defineConfig } from 'vite-plus'
import { fmt, lint } from '@munsonlabs/shipkit/vite/shared'

/**
 * Files a test writes and then compares as written, byte for byte (a kit's built manifest, say). Left as they are, or
 * they'd never match. None yet.
 */
const writtenByTests: string[] = []

/** The repo's own config: the formatting and lint rules every package shares, from shipkit. */
export default defineConfig({
  fmt: { ...fmt, ignorePatterns: [...(fmt?.ignorePatterns ?? []), ...writtenByTests] },
  lint: { ...lint, ignorePatterns: [...(lint.ignorePatterns ?? []), ...writtenByTests] },
  staged: {
    '*': 'vp check --fix',
  },
  run: {
    tasks: {
      // Everything CI checks, one after another: `npx vp run verify`. Each step is cached on the files it reads, so a
      // second run replays what nothing has changed since.
      verify: {
        command: [
          'vp check',
          'vp run -r --cache test',
          'vp run -r --cache build',
          'node buildtools/check-size.mjs',
          'npm run size --workspace @munsonlabs/pegboard',
          'node buildtools/check-packages.mjs',
          'node buildtools/check-agnostic.mjs',
          'node buildtools/check-modules.mjs',
          'tsc -p buildtools/typecheck.json',
        ],
      },
    },
  },
})
