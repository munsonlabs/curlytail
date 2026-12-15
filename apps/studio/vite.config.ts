import base from '@munsonlabs/shipkit/vite/vue.config'
import { packagesFromSource } from '../../packages/vite.source.ts'

export default { ...base, resolve: { ...base.resolve, alias: packagesFromSource }, test: { ...base.test, alias: packagesFromSource } }
