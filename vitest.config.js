import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import { curlytailAliases } from './aliases.js'

/**
 * The milestones' tests, run against your repo (`workspace`) or a milestone's solution (`solutions/m02`), as
 * `TUTORIAL_TARGET` says. A test imports Curlytail by its package names, `@curlytail/core`, as an app does, and an
 * app's own file by its path in that tree, `@target/apps/studio/src/App.vue`.
 */
const target = process.env.TUTORIAL_TARGET ?? 'workspace'
const targetFolder = fileURLToPath(new URL(`./${target}/`, import.meta.url))

export default defineConfig({
  plugins: [vue()],
  resolve: { alias: [{ find: /^@target\/(.*)$/, replacement: `${targetFolder}$1` }, ...curlytailAliases(target)] },
  test: { environment: 'happy-dom', include: ['tests/**/*.spec.js'] },
})
