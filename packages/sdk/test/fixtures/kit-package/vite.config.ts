import vue from '@vitejs/plugin-vue'
import { packagesFromSource } from '../../../../vite.source.ts'

export default { plugins: [vue()], resolve: { alias: packagesFromSource } }
