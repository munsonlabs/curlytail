import base from '@munsonlabs/shipkit/vite/vue.config'
import { exampleAliases } from '../../aliases.ts'

// Only for its tests: the extension itself is one file, with no build.
export default { ...base, test: { ...base.test, alias: exampleAliases } }
