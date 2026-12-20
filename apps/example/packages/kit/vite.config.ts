import { curlytailLibrary } from '../../../../packages/vite.lib.ts'
import { exampleAliases as alias } from '../../aliases.ts'

const library = curlytailLibrary(
  { index: 'src/index.ts', studio: 'src/studio.ts', 'story-page': 'src/story-page/index.ts', samples: 'src/samples.ts' },
  { neverBundle: [/^example-/] },
)

export default { ...library, test: { ...library.test, alias, setupFiles: ['test/setup.ts'] } }
