import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import base from '@munsonlabs/shipkit/vite/vue.config'
import { appFolder } from '../../../../packages/vite.app.ts'
import { packagesFromSource } from '../../../../packages/vite.source.ts'

const kitAt = (path: string) => fileURLToPath(new URL(`../../packages/kit/src/${path}`, import.meta.url))
const kitFromSource = [
  { find: /^stories-kit$/, replacement: kitAt('index.ts') },
  { find: /^stories-kit\/story-page$/, replacement: kitAt('story-page/index.ts') },
]
const alias = [...packagesFromSource, ...kitFromSource]

// Built into the stories app's install by the feed's curlytail() plugin, which tells it where that install is.
export default {
  ...base,
  ...appFolder(import.meta.url),
  // Its own, not shipkit's: it's built inside the feed's dev server, and one Vue plugin can't build for both.
  plugins: [vue()],
  resolve: { ...base.resolve, alias },
  test: { ...base.test, alias },
}
