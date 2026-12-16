import { fileURLToPath } from 'node:url'
import { mergeConfig } from 'vite-plus'
import base from '@munsonlabs/shipkit/vite/vue.config'
import { packagesFromSource } from '../../packages/vite.source.ts'
// From its source, as the page's packages are: a config loads before aliases apply, and so needs nothing built first.
import { curlytailServer } from '../../packages/server/src/node/index.ts'

export default mergeConfig(base, {
  plugins: [curlytailServer({ folder: fileURLToPath(new URL('./server/data', import.meta.url)) })],
  resolve: { alias: packagesFromSource },
  test: { alias: packagesFromSource },
})
