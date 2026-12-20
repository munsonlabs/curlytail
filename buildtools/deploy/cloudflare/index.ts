// The API on Workers, the studio and the static sites on Cloudflare Pages, the studio signing people in with any OIDC provider.
import type { Provider } from '../cli.ts'
import { deployApi, pruneApi } from './apiApp.ts'
import { deploySites, pruneSites } from './pages.ts'
import { deployStudio, pruneStudio } from './studio.ts'

const cloudflare: Provider = {
  name: 'Cloudflare',
  settings: [
    ['CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID', 'every command'],
    ['OIDC_ISSUER, OIDC_AUDIENCE', 'api and studio: the provider people sign in with, and the API its tokens are for'],
    ['API_ADDRESS', 'api, studio and sites, optional: the live API’s own domain, in place of its workers.dev address'],
    ['OIDC_ALLOW_EMAILS, OIDC_ALLOW_DOMAINS, OIDC_ALLOW_GROUPS, OIDC_ALLOW_CLIENTS', 'api, optional: who of the provider’s may in'],
    ['OIDC_ROLE_CLAIM, OIDC_ADMINS', 'api, optional: the claim each one’s role is in, and who’s an admin whatever it says'],
    ['CURLYTAIL_CLIENT_ID, CURLYTAIL_CLIENT_SECRET', 'api, optional: the deploy’s own client of the provider, for the publishing check'],
  ],
  deployApi,
  pruneApi,
  deployStudio,
  pruneStudio,
  deploySites,
  pruneSites,
}

export default cloudflare
