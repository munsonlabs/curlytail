import { curlytailLibrary } from '../../vite.lib.ts'

export default curlytailLibrary(
  { index: 'src/index.ts', app: 'src/app.ts', vite: 'src/vite/index.ts' },
  { neverBundle: [/^node:/, 'vite', /^@vitejs\//] },
)
