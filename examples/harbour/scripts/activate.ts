// Before an environment switches to a version already uploaded (or back to one, a rollback), what the deploy repo asks:
//   CURLYTAIL_STUDIO=https://<studio> node scripts/activate.ts https://<site>/<version>/front/curlytail
import { serverHeaders } from '@curlytail/sdk/login'
import { checkBeforeSwitching } from './switching.ts'

const install = process.argv[2]
const studio = process.env.CURLYTAIL_STUDIO
if (!install || !studio) {
  console.error('Give the install’s address, and its environment’s studio as CURLYTAIL_STUDIO.')
  process.exit(2)
}

const { switching, said } = await checkBeforeSwitching({
  install,
  studio,
  block: process.env.CURLYTAIL_CHECK === 'block',
  forcedBecause: process.env.CURLYTAIL_DEPLOY_FORCE,
  headers: await serverHeaders(),
})
for (const line of said) (switching ? console.log : console.error)(line)
if (!switching) process.exit(1)
console.log(`Switch the environment to ${install} now.`)
