import { vueConfig } from '@munsonlabs/shipkit/vite/vue.config'
import { exampleAliases as alias } from '../../aliases.ts'

const base = vueConfig(import.meta.url)

// Only for its tests: what reads it reads its source.
export default { ...base, test: { ...base.test, alias, setupFiles: ['test/setup.ts'] } }
