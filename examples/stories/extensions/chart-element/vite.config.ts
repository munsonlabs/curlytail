import { fileURLToPath } from 'node:url'
import base from '@munsonlabs/shipkit/vite/vue.config'
import { packagesFromSource } from '../../../../packages/vite.source.ts'

const kit = { find: /^stories-kit$/, replacement: fileURLToPath(new URL('../../packages/kit/src/index.ts', import.meta.url)) }

// Only for its tests: the extension itself is one file, with no build.
export default { ...base, test: { ...base.test, alias: [...packagesFromSource, kit] } }
