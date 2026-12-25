import { vueConfig } from '@munsonlabs/shipkit/vite/vue.config'

// Only for its tests: what reads it reads its source.
export default vueConfig(import.meta.url)
