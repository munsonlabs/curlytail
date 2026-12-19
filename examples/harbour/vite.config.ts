import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite-plus'
import base from '@munsonlabs/shipkit/vite/vue.config'
import { packagesFromSource, sourceAliasesIn } from '../../packages/vite.source.ts'

// Where the front page serves the Herald's install, as a library names it for its app.
const APP = 'http://localhost:5322/front/curlytail'

// `vp run <task>` here, or `npm run dev:harbour` and `npm run pipeline:harbour` from the repo's root.
export default defineConfig({
  plugins: base.plugins,
  test: {
    ...base.test,
    include: ['test/**/*.spec.ts'],
    alias: [...packagesFromSource, ...sourceAliasesIn(fileURLToPath(new URL('./packages/', import.meta.url)))],
  },
  run: {
    tasks: {
      // The studio, its API and the front page together, the app rebuilt on every change, offered to a new library as its app.
      dev: {
        command: `CURLYTAIL_APP=${APP} vp run --filter api-app --filter studio-app --filter harbour-front --parallel --log labeled dev`,
        cache: false,
      },
      // Build, pack, check against each environment's studio, deploy into deploy/: never cached, as it asks studios
      // what's live. Node runs it as it is, so what it imports is built first.
      pipeline: {
        command: 'node scripts/pipeline.ts',
        dependsOn: ['@curlytail/builds#build', '@curlytail/sdk#build'],
        cache: false,
      },
    },
  },
})
