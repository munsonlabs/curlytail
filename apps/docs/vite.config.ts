import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { vueConfig } from '@munsonlabs/shipkit/vite/vue.config'
import { packagesFromSource } from '../../packages/vite.source.ts'
import { markdownSite } from './markdown/plugin.ts'
import { brandMarks } from './scripts/brandMarks.ts'

const root = fileURLToPath(new URL('.', import.meta.url))
const MARKS = fileURLToPath(new URL('../../buildtools/brand/marks', import.meta.url))
const base = vueConfig(import.meta.url)

// Shipkit's Vue app, its plugins replaced: Vue reads a page's Markdown too, once markdownSite has made it a component.
// Pegboard and the repo's other packages are read from their source.
export default {
  ...base,
  plugins: [markdownSite(root), vue({ include: [/\.vue$/, /\.md$/] }), brandMarks(MARKS)],
  resolve: { alias: [...packagesFromSource, { find: '@', replacement: `${root}src` }] },
  // One stylesheet, linked from every page's HTML: a page's own parts are drawn styled before any script loads them.
  build: { ...base.build, cssCodeSplit: false },
  server: { port: 5199, strictPort: true },
  test: { ...base.test, alias: packagesFromSource },
}
