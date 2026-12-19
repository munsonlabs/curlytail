import { mergeConfig } from 'vite-plus'
import { vueConfig } from '@munsonlabs/shipkit/vite/vue.config'
import { packagesFromSource } from '../../packages/vite.source.ts'

// Plain static files: its API is an app of its own (`apps/api`), at `VITE_STUDIO_API`, on this machine its port.
export default mergeConfig(vueConfig(import.meta.url), {
  resolve: { alias: packagesFromSource },
  test: { alias: packagesFromSource },
})
