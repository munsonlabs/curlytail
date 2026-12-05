import { defineConfig } from 'vite-plus'
import { fmt, lint } from '@munsonlabs/shipkit/vite/shared'

/** The repo's own config: the formatting and lint rules every package shares, from shipkit. */
export default defineConfig({
  fmt,
  lint,
  staged: {
    '*': 'vp check --fix',
  },
})
