import { defineConfig } from 'vite-plus'
import { vueConfig } from '@munsonlabs/shipkit/vite/vue.config'

const base = vueConfig(import.meta.url)

// `vp run <task>` here, or `npm run dev:example` and `npm run pipeline:example` from the repo's root.
export default defineConfig({
  plugins: base.plugins,
  resolve: base.resolve,
  ssr: base.ssr,
  test: {
    ...base.test,
    include: ['tools/pipeline/test/**/*.spec.ts'],
  },
  run: {
    tasks: {
      // The studio, its API, the app and its admin together, signed in through the example's sign-in.
      dev: { command: 'node tools/dev.ts', cache: false },
      // Build, pack, check against each environment's studio, deploy into deploy/: never cached, as it asks studios
      // what's live. Node runs it as it is, so what it imports is built first.
      pipeline: {
        command: 'node tools/pipeline/pipeline.ts',
        dependsOn: ['@curlytail/studio#build', '@curlytail/sdk#build'],
        cache: false,
      },
      // The built app on a slow phone, reading a library live on a studio on this machine (tools/bench/).
      bench: { command: 'node tools/bench/bench.ts', cache: false },
    },
  },
})
