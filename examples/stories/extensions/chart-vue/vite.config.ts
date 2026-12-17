import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import base from '@munsonlabs/shipkit/vite/vue.config'
import { packagesFromSource } from '../../../../packages/vite.source.ts'
// From its source, as an app's config does in this repo: a config loads before aliases apply.
import { sharedFromThePage } from '../../../../packages/modules/builds/src/vite/index.ts'

const kit = { find: /^stories-kit$/, replacement: fileURLToPath(new URL('../../packages/kit/src/index.ts', import.meta.url)) }
const folder = (path: string) => fileURLToPath(new URL(path, import.meta.url))

// `dist/chart.js` and its styles in the element's shadow, Vue the page's; `npm run dev` the preview page, with its own.
export default {
  ...base,
  root: folder('.'),
  plugins: [vue({ customElement: true }), { ...sharedFromThePage(), apply: 'build' as const }],
  resolve: { alias: packagesFromSource },
  build: {
    outDir: folder('dist'),
    emptyOutDir: true,
    lib: { entry: folder('src/index.ts'), formats: ['es' as const], fileName: () => 'chart.js' },
  },
  test: { ...base.test, alias: [...packagesFromSource, kit] },
}
