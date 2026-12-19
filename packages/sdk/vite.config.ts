import { curlytailLibrary } from '../vite.lib.ts'

export default curlytailLibrary(
  {
    index: 'src/index.ts',
    api: 'src/api/index.ts',
    server: 'src/server/index.ts',
    login: 'src/login/index.ts',
    client: 'src/client/index.ts',
    checks: 'src/checks/index.ts',
    command: 'src/command/index.ts',
  },
  { bundled: ['@munsonlabs/tokengate'] },
)
