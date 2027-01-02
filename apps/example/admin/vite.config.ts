import { mergeConfig } from 'vite-plus'
import { vueConfig } from '@munsonlabs/shipkit/vite/vue.config'
import { devStudioJsonPlugin } from './devStudioJson.ts'

// The app's own pages, the studio and the editor among them, each package read from source; on this machine its dev
// server answers `/studio.json`, naming the example's sign-in as its provider.
export default mergeConfig(vueConfig(import.meta.url), {
  plugins: [devStudioJsonPlugin()],
  // Its one test runs the example's dev servers and a browser, which a busy machine takes a while to start.
  test: { environment: 'node', include: ['test/**/*.spec.ts'], testTimeout: 240_000, hookTimeout: 180_000 },
})
