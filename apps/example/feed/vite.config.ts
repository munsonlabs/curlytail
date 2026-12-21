import { fileURLToPath } from 'node:url'
import { vueConfig } from '@munsonlabs/shipkit/vite/vue.config'
import { importFromSource } from '../../../packages/vite.source.ts'
import { exampleAliases as alias } from '../aliases.ts'
import { sampleFeed } from './sampleFeed.ts'

// Node reads a config's imports from each package's build, so these are read from source and nothing is built first.
// An app outside the repo imports `curlytail` from `@curlytail/studio/vite` as it's published.
const { curlytail } = await importFromSource<typeof import('@curlytail/studio/vite')>('@curlytail/studio/vite')
const { editions, samples } = await importFromSource<typeof import('example-kit/samples')>('example-kit/samples', alias)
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
      webviews: { 'story-page': '../story-page' },
      // The feed itself is what a studio's phone shows of a library on this app.
      preview: '/?preview&library={library}',
      element: true,
      // The studio's API on this machine (apps/api), which it publishes from.
      devStudio: 'http://localhost:5198',
    }),
    sampleFeed({ stories: samples, editions }),
  ],
  build: { ...base.build, rollupOptions: { ...base.build?.rollupOptions, input: { feed: page('index.html'), embed: page('embed.html') } } },
  resolve: { ...base.resolve, alias },
  // Room for a test's waits on a busy machine (`test/feed.spec.ts`'s `drawn`), past Vitest's 5s.
  test: { ...base.test, alias, testTimeout: 15_000 },
}
