import { fileURLToPath } from 'node:url'
import { vueConfig } from '@munsonlabs/shipkit/vite/vue.config'
import { packagesFromSource, sourceAliasesIn } from '../../../../packages/vite.source.ts'
// From its source, as the page's packages are: a config loads before aliases apply, and so needs nothing built first.
import { curlytail } from '../../../../packages/modules/builds/src/vite/index.ts'

const alias = [...packagesFromSource, ...sourceAliasesIn(fileURLToPath(new URL('../../packages/', import.meta.url)))]
const base = vueConfig(import.meta.url)
const page = (name: string) => fileURLToPath(new URL(name, import.meta.url))

export default {
  ...base,
  plugins: [
    ...base.plugins!,
    curlytail({
      id: 'harbour',
      name: 'Harbour Herald',
      entry: fileURLToPath(new URL('../../packages/kit/src/studio.ts', import.meta.url)),
      webviews: { 'story-page': '../story-page' },
      // Where the Herald's site keeps it, beside the front page, as an existing site picks its own folders.
      at: '/front/curlytail/',
      preview: '/front.html?preview&library={library}',
      element: true,
      // The studio's API on this machine (apps/api), which it publishes from.
      devStudio: 'http://localhost:5198',
    }),
  ],
  build: { ...base.build, rollupOptions: { ...base.build?.rollupOptions, input: { front: page('front.html'), embed: page('embed.html') } } },
  resolve: { ...base.resolve, alias },
  test: { ...base.test, alias },
}
