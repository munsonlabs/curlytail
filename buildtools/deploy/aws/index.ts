// The static sites to S3. Not the studio or its API: on AWS the API runs as on any Node host, serveStudio over s3Storage.
import type { Provider } from '../cli.ts'
import { stop } from '../../script.ts'
import { deploySites, pruneSites } from './sites.ts'

const notYet = () =>
  stop(
    "The studio isn't deployed to AWS by this script: run it on any Node host with serveStudio over s3Storage (@curlytail/server/node), or use --provider cloudflare.",
  )

const aws: Provider = {
  name: 'AWS',
  settings: [
    ['AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY', 'every command (AWS_SESSION_TOKEN too, for keys that expire)'],
    ['AWS_REGION', "every command: the region the sites' buckets are in"],
    ['STUDIO_API', 'sites: the live API’s address, for a site built with it (the stories app)'],
  ],
  deployApi: async () => notYet(),
  pruneApi: async () => notYet(),
  deployStudio: async () => notYet(),
  pruneStudio: async () => notYet(),
  deploySites,
  pruneSites,
}

export default aws
