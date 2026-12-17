import { fileURLToPath } from 'node:url'
import { curlytailLibrary } from '../../../../packages/vite.lib.ts'

const library = curlytailLibrary({ index: 'src/index.ts', studio: 'src/studio.ts', 'story-page': 'src/story-page/index.ts' })
const kitAt = (path: string) => fileURLToPath(new URL(`./src/${path}`, import.meta.url))
const kitFromSource = [
  { find: /^stories-kit$/, replacement: kitAt('index.ts') },
  { find: /^stories-kit\/studio$/, replacement: kitAt('studio.ts') },
  { find: /^stories-kit\/story-page$/, replacement: kitAt('story-page/index.ts') },
]

export default { ...library, test: { ...library.test, alias: [...library.test.alias, ...kitFromSource], setupFiles: ['test/setup.ts'] } }
