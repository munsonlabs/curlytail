import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite-plus'
import base from '@munsonlabs/shipkit/vite/vue.config'
import { packagesFromSource, sourceAliasesIn } from '../../packages/vite.source.ts'

// Where the feed serves the app's install, as a library names it for its app.
const APP = 'http://localhost:5320/curlytail'

// `vp run <task>` here, or `npm run dev:example` and `npm run pipeline:example` from the repo's root.
export default defineConfig({
  plugins: base.plugins,
  test: {
    ...base.test,
    include: ['test/**/*.spec.ts'],
    alias: [...packagesFromSource, ...sourceAliasesIn(fileURLToPath(new URL('./packages/', import.meta.url)))],
  },
  run: {
    tasks: {
      // The studio, its API and the feed together, the app rebuilt on every change, offered to a new library as its app.
      dev: {
        command: `CURLYTAIL_APP=${APP} vp run --filter api-app --filter studio-app --filter example-feed --parallel --log labeled dev`,
        cache: false,
      },
      // Build, pack, check against each environment's studio, deploy into deploy/: never cached, as it asks studios
      // what's live. Node runs it as it is, so what it imports is built first.
      pipeline: {
        command: 'node scripts/pipeline.ts',
        dependsOn: ['@curlytail/studio#build', '@curlytail/sdk#build'],
        cache: false,
      },
    },
  },
})
