import { fileURLToPath } from 'node:url'
import base from '@munsonlabs/shipkit/vite/vue.config'
import { appFolder } from '../../../../packages/vite.app.ts'
import { packagesFromSource, sourceAliasesIn } from '../../../../packages/vite.source.ts'
// From its source, as the page's packages are: a config loads before aliases apply, and so needs nothing built first.
import { curlytail } from '../../../../packages/modules/builds/src/vite/index.ts'

const alias = [...packagesFromSource, ...sourceAliasesIn(fileURLToPath(new URL('../../packages/', import.meta.url)))]
const folder = appFolder(import.meta.url)

export default {
  ...base,
  ...folder,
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
      devStudio: 'http://localhost:5197',
    }),
  ],
  build: { ...folder.build, rollupOptions: { ...folder.build.rollupOptions, input: fileURLToPath(new URL('front.html', import.meta.url)) } },
  resolve: { ...base.resolve, alias },
  test: { ...base.test, alias },
}
