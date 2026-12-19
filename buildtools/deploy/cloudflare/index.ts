// The studio and the static sites on Cloudflare Pages, the studio signing people in with any OIDC provider.
import type { Provider } from '../cli.ts'
import { deploySites, pruneSites } from './pages.ts'
import { deployStudio, pruneStudio } from './studio.ts'

const cloudflare: Provider = {
  name: 'Cloudflare',
  settings: [
    ['CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID', 'every command'],
    [
      'OIDC_ISSUER, OIDC_AUDIENCE, OIDC_STUDIO_CLIENT_ID',
      'studio: the provider people sign in with, the API its tokens are for, and the page’s client',
    ],
    ['OIDC_ALLOW_EMAILS, OIDC_ALLOW_DOMAINS, OIDC_ALLOW_GROUPS, OIDC_ALLOW_CLIENTS', 'studio, optional: who of the provider’s may in'],
    ['CURLYTAIL_CLIENT_ID, CURLYTAIL_CLIENT_SECRET', 'studio, optional: the deploy’s own client of the provider, for the publishing check'],
  ],
  deployStudio,
  pruneStudio,
  deploySites,
  pruneSites,
}

export default cloudflare
