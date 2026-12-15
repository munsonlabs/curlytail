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
})
