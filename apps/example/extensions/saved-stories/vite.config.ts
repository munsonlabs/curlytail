import { vueConfig } from '@munsonlabs/shipkit/vite/vue.config'

// Only for its tests: the extension itself is one file, with no build.
export default vueConfig(import.meta.url)
