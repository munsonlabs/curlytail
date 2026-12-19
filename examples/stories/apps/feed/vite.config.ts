import { fileURLToPath } from 'node:url'
import { vueConfig } from '@munsonlabs/shipkit/vite/vue.config'
import { packagesFromSource } from '../../../../packages/vite.source.ts'
// From its source, as the page's packages are: a config loads before aliases apply, and so needs nothing built first.
import { curlytail } from '../../../../packages/modules/builds/src/vite/index.ts'

const kitAt = (path: string) => fileURLToPath(new URL(`../../packages/kit/src/${path}`, import.meta.url))
const kitFromSource = [
  { find: /^stories-kit$/, replacement: kitAt('index.ts') },
  { find: /^stories-kit\/story-page$/, replacement: kitAt('story-page/index.ts') },
]
const alias = [...packagesFromSource, ...kitFromSource]
const base = vueConfig(import.meta.url)
const page = (name: string) => fileURLToPath(new URL(name, import.meta.url))

export default {
  ...base,
  plugins: [
    ...base.plugins!,
    curlytail({
      id: 'stories',
      name: 'Stories',
      entry: kitAt('studio.ts'),
      webviews: { 'story-page': '../story-page' },
      // The feed itself is what a studio's phone shows of a library on this app.
      preview: '/?preview&library={library}',
      element: true,
      // The studio's API on this machine (apps/api), which it publishes from.
      devStudio: 'http://localhost:5198',
    }),
  ],
  build: { ...base.build, rollupOptions: { ...base.build?.rollupOptions, input: { feed: page('index.html'), embed: page('embed.html') } } },
  resolve: { ...base.resolve, alias },
  test: { ...base.test, alias },
}
