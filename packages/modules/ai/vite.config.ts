import { curlytailLibrary } from '../../vite.lib.ts'

export default curlytailLibrary({ requests: 'src/requests/index.ts', node: 'src/node/index.ts', server: 'src/server.ts', studio: 'src/studio.ts' })
