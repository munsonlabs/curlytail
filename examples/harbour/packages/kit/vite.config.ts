import { fileURLToPath } from 'node:url'
import { curlytailLibrary } from '../../../../packages/vite.lib.ts'
import { sourceAliasesIn } from '../../../../packages/vite.source.ts'

const library = curlytailLibrary(
  { index: 'src/index.ts', studio: 'src/studio.ts', 'story-page': 'src/story-page/index.ts' },
  { neverBundle: [/^harbour-/] },
)
const alias = [...library.test.alias, ...sourceAliasesIn(fileURLToPath(new URL('../', import.meta.url)))]

export default { ...library, test: { ...library.test, alias, setupFiles: ['test/setup.ts'] } }
