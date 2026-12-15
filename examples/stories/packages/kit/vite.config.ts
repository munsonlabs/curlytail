import { fileURLToPath } from 'node:url'
import { curlytailLibrary } from '../../../../packages/vite.lib.ts'

const library = curlytailLibrary({ index: 'src/index.ts' })
const kitFromSource = { find: /^stories-kit$/, replacement: fileURLToPath(new URL('./src/index.ts', import.meta.url)) }

export default { ...library, test: { ...library.test, alias: [...library.test.alias, kitFromSource] } }
