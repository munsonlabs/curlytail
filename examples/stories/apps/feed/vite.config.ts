import { fileURLToPath } from 'node:url'
import base from '@munsonlabs/shipkit/vite/vue.config'
import { packagesFromSource } from '../../../../packages/vite.source.ts'

const kitFromSource = { find: /^stories-kit$/, replacement: fileURLToPath(new URL('../../packages/kit/src/index.ts', import.meta.url)) }
const alias = [...packagesFromSource, kitFromSource]

export default { ...base, resolve: { ...base.resolve, alias }, test: { ...base.test, alias } }
