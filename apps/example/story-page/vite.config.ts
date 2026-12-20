import vue from '@vitejs/plugin-vue'
import { vueConfig } from '@munsonlabs/shipkit/vite/vue.config'
import { exampleAliases as alias } from '../aliases.ts'

const base = vueConfig(import.meta.url)

// Built into the app's install by the feed's curlytail() plugin, which tells it where that install is.
export default {
  ...base,
  // Its own, not shipkit's: it's built inside the feed's dev server, and one Vue plugin can't build for both.
  plugins: [vue()],
  resolve: { ...base.resolve, alias },
  test: { ...base.test, alias },
}
