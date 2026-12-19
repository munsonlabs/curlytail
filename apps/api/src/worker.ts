import { cloudflareWorker } from '@curlytail/server/cloudflare'
import { serverModules } from './modules'

export default cloudflareWorker({ modules: serverModules })
