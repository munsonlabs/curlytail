import { curlytailLibrary } from '../../vite.lib.ts'

export default curlytailLibrary(
  { index: 'src/index.ts', app: 'src/app.ts', server: 'src/server.ts', studio: 'src/studio.ts', vite: 'src/vite/index.ts' },
  { neverBundle: [/^node:/, 'vite', /^@vitejs\//] },
)
