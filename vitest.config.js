import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import { curlytailAliases } from './aliases.js'

/**
 * The milestones' tests, run against your repo (`workspace`) or a milestone's solution (`solutions/m02`), as
 * `TUTORIAL_TARGET` says. A test imports Curlytail by its package names, `@curlytail/core`, as an app does.
 */
const target = process.env.TUTORIAL_TARGET ?? 'workspace'

export default defineConfig({
  plugins: [vue()],
  resolve: { alias: curlytailAliases(target) },
  test: { environment: 'happy-dom', include: ['tests/**/*.spec.js'] },
})
