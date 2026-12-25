import { vueConfig } from '@munsonlabs/shipkit/vite/vue.config'

const base = vueConfig(import.meta.url)

// Only for its tests: what reads it reads its source.
export default { ...base, test: { ...base.test, setupFiles: ['test/setup.ts'] } }
