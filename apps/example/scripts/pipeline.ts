// The example's pipeline, step for step, deploying nowhere: `npx vp run pipeline` here, `npm run pipeline:example` from the root.
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { serverHeaders } from '@curlytail/sdk/login'
import { environmentsFrom, versionOf } from './environments.ts'
import { buildFeed, pipeline } from './steps.ts'

const example = fileURLToPath(new URL('..', import.meta.url))
const version = versionOf(example)

const problems = await pipeline({
  built: join(example, 'feed', 'dist'),
  out: example,
  version,
  environments: environmentsFrom(),
  headers: await serverHeaders(),
  build: () => buildFeed(example, version),
  say: (line) => console.log(line),
})
if (problems.length) {
  console.error(`Not deployed:\n${problems.map((problem) => `  ${problem}`).join('\n')}`)
  process.exit(1)
}
