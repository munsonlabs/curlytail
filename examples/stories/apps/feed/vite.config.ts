import { fileURLToPath } from 'node:url'
import base from '@munsonlabs/shipkit/vite/vue.config'
import { appFolder } from '../../../../packages/vite.app.ts'
import { packagesFromSource } from '../../../../packages/vite.source.ts'
// From its source, as the page's packages are: a config loads before aliases apply, and so needs nothing built first.
import { curlytail } from '../../../../packages/modules/builds/src/vite/index.ts'

const kitAt = (path: string) => fileURLToPath(new URL(`../../packages/kit/src/${path}`, import.meta.url))
const kitFromSource = [
  { find: /^stories-kit$/, replacement: kitAt('index.ts') },
  { find: /^stories-kit\/story-page$/, replacement: kitAt('story-page/index.ts') },
]
const alias = [...packagesFromSource, ...kitFromSource]
const folder = appFolder(import.meta.url)
const page = (name: string) => fileURLToPath(new URL(name, import.meta.url))

export default {
  ...base,
  ...folder,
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
      devStudio: 'http://localhost:5197',
    }),
  ],
  build: { ...folder.build, rollupOptions: { ...folder.build.rollupOptions, input: { feed: page('index.html'), embed: page('embed.html') } } },
  resolve: { ...base.resolve, alias },
  test: { ...base.test, alias },
}
