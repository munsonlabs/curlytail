import { curlytailLibrary } from '../vite.lib.ts'

export default curlytailLibrary({
  api: 'src/api/index.ts',
  server: 'src/server/index.ts',
  login: 'src/login/index.ts',
  client: 'src/client/index.ts',
  checks: 'src/checks/index.ts',
  addresses: 'src/addresses/index.ts',
  oidc: 'src/oidc/index.ts',
  'oidc/standin': 'src/oidc/standin.ts',
  mcp: 'src/mcp/index.ts',
  command: 'src/command/index.ts',
  extensions: 'src/extensions/index.ts',
})
