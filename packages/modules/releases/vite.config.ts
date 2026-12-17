import { curlytailLibrary } from '../../vite.lib.ts'

export default curlytailLibrary({ server: 'src/server.ts', client: 'src/client.ts', channels: 'src/channels/index.ts', studio: 'src/studio.ts' })
