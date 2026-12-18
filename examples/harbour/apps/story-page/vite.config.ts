import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import base from '@munsonlabs/shipkit/vite/vue.config'
import { appFolder } from '../../../../packages/vite.app.ts'
import { packagesFromSource, sourceAliasesIn } from '../../../../packages/vite.source.ts'

const alias = [...packagesFromSource, ...sourceAliasesIn(fileURLToPath(new URL('../../packages/', import.meta.url)))]

// Built into the Herald's install by the front page's curlytail() plugin, which tells it where that install is.
export default {
  ...base,
  ...appFolder(import.meta.url),
  // Its own, not shipkit's: it's built inside the front page's dev server, and one Vue plugin can't build for both.
  plugins: [vue()],
  resolve: { ...base.resolve, alias },
  test: { ...base.test, alias },
}
