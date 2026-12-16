import { fileURLToPath } from 'node:url'
import { loadEnv, mergeConfig } from 'vite-plus'
import type { ConfigEnv } from 'vite-plus'
import base from '@munsonlabs/shipkit/vite/vue.config'
import { appFolder } from '../../packages/vite.app.ts'
import { packagesFromSource } from '../../packages/vite.source.ts'
// From its source, as the page's packages are: a config loads before aliases apply, and so needs nothing built first.
import { curlytailServer } from '../../packages/server/src/node/index.ts'

// The stories feed's install, as its `npm run dev` serves it.
const FEED_IN_DEV = 'http://localhost:5320/curlytail'

function appAddressInDev({ command, mode }: ConfigEnv) {
  if (command !== 'serve' || mode !== 'development') return {}
  const { VITE_APP_ADDRESS = FEED_IN_DEV } = loadEnv(mode, fileURLToPath(new URL('.', import.meta.url)), 'VITE_')
  return { 'import.meta.env.VITE_APP_ADDRESS': JSON.stringify(VITE_APP_ADDRESS) }
}

export default (env: ConfigEnv) =>
  mergeConfig(base, {
    ...appFolder(import.meta.url),
    plugins: [curlytailServer({ folder: fileURLToPath(new URL('./server/data', import.meta.url)) })],
    define: appAddressInDev(env),
    resolve: { alias: packagesFromSource },
    test: { alias: packagesFromSource },
  })
