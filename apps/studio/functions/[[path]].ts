// public/_routes.json sends only /api/* and /published/* here.
import { cloudflarePages } from '@curlytail/server/cloudflare'

export const onRequest = cloudflarePages()
