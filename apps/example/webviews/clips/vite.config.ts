import vue from '@vitejs/plugin-vue'
import { vueConfig } from '@munsonlabs/shipkit/vite/vue.config'

const base = vueConfig(import.meta.url)

// Built into the app's install by the example app's curlytail() plugin, which tells it where that install is.
export default {
  ...base,
  // Its own, not shipkit's: it's built inside the example app's dev server, and one Vue plugin can't build for both.
  plugins: [vue()],
}
