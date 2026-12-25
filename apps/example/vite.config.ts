import { defineConfig } from 'vite-plus'
import { vueConfig } from '@munsonlabs/shipkit/vite/vue.config'
import { exampleAliases } from './aliases.ts'

const base = vueConfig(import.meta.url)

// `vp run <task>` here, or `npm run dev:example` and `npm run pipeline:example` from the repo's root.
export default defineConfig({
  plugins: base.plugins,
  test: {
    ...base.test,
    include: ['test/**/*.spec.ts'],
    alias: exampleAliases,
  },
  run: {
    tasks: {
      // The studio, its API, the app and the newsroom together, signed in through the newsroom's stand-in provider.
      dev: { command: 'node dev.ts', cache: false },
      // Build, pack, check against each environment's studio, deploy into deploy/: never cached, as it asks studios
      // what's live. Node runs it as it is, so what it imports is built first.
      pipeline: {
        command: 'node scripts/pipeline.ts',
        dependsOn: ['@curlytail/studio#build', '@curlytail/sdk#build'],
        cache: false,
      },
      // The built app on a slow phone, reading a library live on a studio on this machine (bench/).
      bench: { command: 'node bench/bench.ts', cache: false },
    },
  },
})
