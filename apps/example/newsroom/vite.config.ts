import { mergeConfig } from 'vite-plus'
import { vueConfig } from '@munsonlabs/shipkit/vite/vue.config'
import { exampleAliases as alias } from '../aliases.ts'
import { newsroomDevServer } from './devServer.ts'

// The app's own pages, the studio and the editor among them, each package read from source; on this machine its dev
// server answers its provider and `/studio.json`.
export default mergeConfig(vueConfig(import.meta.url), {
  plugins: [newsroomDevServer()],
  resolve: { alias },
  // Its one test runs the example's dev servers and a browser, which a busy machine takes a while to start.
  test: { alias, environment: 'node', include: ['test/**/*.spec.ts'], testTimeout: 240_000, hookTimeout: 180_000 },
})
