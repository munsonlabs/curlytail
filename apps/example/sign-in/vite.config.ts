import { defineConfig } from 'vite-plus'
import { sourceResolve } from '@munsonlabs/shipkit/vite/shared'
import { standInProvider } from './src/standInProvider.ts'

// Each package read from source, so the provider loads without a build, as on a fresh checkout.
export default defineConfig({ ...sourceResolve(), plugins: [standInProvider()] })
