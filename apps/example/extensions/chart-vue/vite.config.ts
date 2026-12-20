import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import base from '@munsonlabs/shipkit/vite/vue.config'
import { importFromSource, packagesFromSource } from '../../../../packages/vite.source.ts'
import { exampleAliases } from '../../aliases.ts'

// Node reads a config's imports from each package's build, so it's read from source and nothing is built first. An app
// outside the repo imports it from `@curlytail/studio/vite` as it's published.
const { sharedFromThePage } = await importFromSource<typeof import('@curlytail/studio/vite')>('@curlytail/studio/vite')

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
  test: { ...base.test, alias: exampleAliases },
}
