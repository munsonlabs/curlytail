import { fileURLToPath } from 'node:url'
import base from '@munsonlabs/shipkit/vite/vue.config'
import { packagesFromSource } from '../../../../packages/vite.source.ts'
import { installApp } from './install/installApp.ts'

const kitAt = (path: string) => fileURLToPath(new URL(`../../packages/kit/src/${path}`, import.meta.url))
const kitFromSource = { find: /^stories-kit$/, replacement: kitAt('index.ts') }
const alias = [...packagesFromSource, kitFromSource]

export default {
  ...base,
  plugins: [...base.plugins!, installApp({ id: 'stories', name: 'Stories', entry: kitAt('studio.ts'), alias })],
  resolve: { ...base.resolve, alias },
  test: { ...base.test, alias },
}
