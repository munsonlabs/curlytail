import { fileURLToPath } from 'node:url'
import { vueConfig } from '@munsonlabs/shipkit/vite/vue.config'
import { importFromSource } from '@munsonlabs/shipkit/vite/shared'
import { sampleFeed } from './sampleFeed.ts'

// Node reads a config's imports from each package's build, so these are read from source and nothing is built first.
// An app outside the repo imports `curlytail` from `@curlytail/studio/vite` as it's published.
const { curlytail } = await importFromSource<typeof import('@curlytail/studio/vite')>('@curlytail/studio/vite')
const { editions, samples } = await importFromSource<typeof import('example-kit/samples')>('example-kit/samples')
const base = vueConfig(import.meta.url)
const page = (name: string) => fileURLToPath(new URL(name, import.meta.url))

export default {
  ...base,
  plugins: [
    ...base.plugins!,
    curlytail({
      id: 'example',
      name: 'Example',
      entry: fileURLToPath(new URL('../packages/kit/src/studio.ts', import.meta.url)),
      webviews: { article: '../webviews/article', clips: '../webviews/clips' },
      // The page itself is what a studio's phone shows of a library on this app.
      preview: '/?preview&library={library}',
      element: true,
      // The studio's API on this machine (apps/api), which it publishes from.
      devStudio: 'http://localhost:5198',
    }),
    sampleFeed({ stories: samples, editions }),
  ],
  build: {
    ...base.build,
    chunkImportMap: true,
    rollupOptions: { ...base.build?.rollupOptions, input: { index: page('index.html'), embed: page('embed.html') } },
  },
  // Room for a test's waits on a busy machine (`test/app.spec.ts`'s `drawn`), past Vitest's 5s.
  test: { ...base.test, testTimeout: 15_000 },
}
