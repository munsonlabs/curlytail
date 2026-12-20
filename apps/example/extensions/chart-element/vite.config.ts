import { vueConfig } from '@munsonlabs/shipkit/vite/vue.config'
import { exampleAliases } from '../../aliases.ts'

const base = vueConfig(import.meta.url)

// Only for its tests: the extension itself is one file, with no build.
export default { ...base, test: { ...base.test, alias: exampleAliases } }
