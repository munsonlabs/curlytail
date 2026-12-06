import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { readdirSync } from 'node:fs'
import { curlytailAliases } from './aliases.js'

const here = (path) => fileURLToPath(new URL(path, import.meta.url))
const newest = readdirSync(here('./solutions')).filter((name) => /^m\d+$/.test(name)).sort().at(-1)

/**
 * The tutorial site. It shows the solutions' files as text and runs them as its live previews, and, when the prototype's
 * repo is beside this one (`../curlytail-prototype`), shows its real files too.
 */
export default defineConfig({
  plugins: [vue()],
  // A solution that imports Curlytail by name (the editor imports @curlytail/core) gets the newest milestone's.
  resolve: { alias: [{ find: '@solutions', replacement: here('./solutions') }, ...curlytailAliases(`solutions/${newest}`)] },
  server: { fs: { allow: [here('.'), here('../curlytail-prototype')] } },
})
