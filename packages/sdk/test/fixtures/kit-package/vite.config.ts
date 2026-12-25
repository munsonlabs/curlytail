import vue from '@vitejs/plugin-vue'
import { sourceResolve } from '@munsonlabs/shipkit/vite/shared'

export default { plugins: [vue()], ...sourceResolve() }
