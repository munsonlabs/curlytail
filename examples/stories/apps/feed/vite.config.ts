import { fileURLToPath } from 'node:url'
import base from '@munsonlabs/shipkit/vite/vue.config'
import { packagesFromSource } from '../../../../packages/vite.source.ts'
// From its source, as the page's packages are: a config loads before aliases apply, and so needs nothing built first.
import { installApp } from '../../../../packages/modules/builds/src/vite/index.ts'

const kitAt = (path: string) => fileURLToPath(new URL(`../../packages/kit/src/${path}`, import.meta.url))
const kitFromSource = { find: /^stories-kit$/, replacement: kitAt('index.ts') }
const alias = [...packagesFromSource, kitFromSource]

export default {
  ...base,
  plugins: [...base.plugins!, installApp({ id: 'stories', name: 'Stories', entry: kitAt('studio.ts'), alias })],
  resolve: { ...base.resolve, alias },
  test: { ...base.test, alias },
}
