import { curlytailLibrary } from '../../../../packages/vite.lib.ts'
import { exampleAliases } from '../../aliases.ts'

const library = curlytailLibrary({ index: 'src/index.ts' })

export default { ...library, test: { ...library.test, alias: exampleAliases } }
