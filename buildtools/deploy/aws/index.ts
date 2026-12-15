// The static sites to S3. Not the studio yet: its server needs an AWS host in @curlytail/server first (#56, #65).
import type { Provider } from '../cli.ts'
import { stop } from '../../script.ts'
import { deploySites, pruneSites } from './sites.ts'

const notYet = () =>
  stop(
    "The studio isn't deployed to AWS yet: its server needs an AWS host in @curlytail/server first (s3Storage, #56, and a Node or Lambda entry, #65). Use --provider cloudflare.",
  )

const aws: Provider = {
  name: 'AWS',
  settings: [
    ['AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY', 'every command (AWS_SESSION_TOKEN too, for keys that expire)'],
    ['AWS_REGION', "every command: the region the sites' buckets are in"],
  ],
  deployStudio: async () => notYet(),
  pruneStudio: async () => notYet(),
  deploySites,
  pruneSites,
}

export default aws
