// The studio and the static sites on Cloudflare Pages, the studio behind Cloudflare Access.
import type { Provider } from '../cli.ts'
import { deploySites, pruneSites } from './pages.ts'
import { deployStudio, pruneStudio } from './studio.ts'

const cloudflare: Provider = {
  name: 'Cloudflare',
  settings: [
    ['CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID', 'every command'],
    ['ACCESS_EMAIL', 'studio: who may sign in, comma-separated'],
    ['CF_ACCESS_CLIENT_ID, CF_ACCESS_CLIENT_SECRET', 'studio, optional: a service token, for scripts and the publishing check'],
  ],
  deployStudio,
  pruneStudio,
  deploySites,
  pruneSites,
}

export default cloudflare
