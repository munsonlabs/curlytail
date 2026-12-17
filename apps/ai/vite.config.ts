import base from '@munsonlabs/shipkit/vite/vue.config'
import { packagesFromSource } from '../../packages/vite.source.ts'

// Its tests, and the command run from source in the repo (`bin/curlytail-ai.js`), read every package from source.
export default {
  ...base,
  resolve: { alias: packagesFromSource },
  test: { ...base.test, environment: 'node', alias: packagesFromSource },
}
