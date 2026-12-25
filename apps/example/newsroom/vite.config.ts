import { mergeConfig } from 'vite-plus'
import { vueConfig } from '@munsonlabs/shipkit/vite/vue.config'
import { devSignInPlugin } from './devSignIn.ts'

// The app's own pages, the studio and the editor among them, each package read from source; on this machine its dev
// server answers its provider and `/studio.json`.
export default mergeConfig(vueConfig(import.meta.url), {
  plugins: [devSignInPlugin()],
  // Its one test runs the example's dev servers and a browser, which a busy machine takes a while to start.
  test: { environment: 'node', include: ['test/**/*.spec.ts'], testTimeout: 240_000, hookTimeout: 180_000 },
})
