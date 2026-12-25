import { mergeConfig } from 'vite-plus'
import { vueConfig } from '@munsonlabs/shipkit/vite/vue.config'
import { devStudioJsonPlugin } from './devStudioJson.ts'

// Plain static files: its API is an app of its own (`apps/api`), named by `/studio.json`, which the dev server answers.
export default mergeConfig(vueConfig(import.meta.url), {
  plugins: [devStudioJsonPlugin()],
  build: { chunkImportMap: true },
})
