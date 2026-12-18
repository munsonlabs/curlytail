import { fileURLToPath } from 'node:url'
import { curlytailLibrary } from '../../../../packages/vite.lib.ts'
import { sourceAliasesIn } from '../../../../packages/vite.source.ts'

const library = curlytailLibrary({ index: 'src/index.ts' }, { neverBundle: [/^harbour-/] })

export default {
  ...library,
  test: { ...library.test, alias: [...library.test.alias, ...sourceAliasesIn(fileURLToPath(new URL('../', import.meta.url)))] },
}
