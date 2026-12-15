// The studio on Pages, as the sites are: its page static, `@curlytail/server` a Function, behind Access, never unlocked.
import { execFileSync } from 'node:child_process'
import { done, required, step, stop } from '../../script.ts'
import { lockStudio, serviceTokenId, zeroTrustTeam } from './access.ts'
import { type Login, cloudflareApi, ensureBucket } from './api.ts'
import { type ServiceToken, checkLocked, checkPublishing, checkServiceToken, untilItsUp } from './checks.ts'
import { addressOf, configureProject, deletePreviews, deployToPages, ensureProject } from './pages.ts'
import { STUDIO_FOLDER_ON_DISK, lockedHost, projectSettings, studioBuildEnv, whichStudio } from './which.ts'

function readLogin(): Login {
  return {
    token: required('CLOUDFLARE_API_TOKEN', 'make one in the dashboard (My Profile → API Tokens), with the permissions apps/studio/README.md lists'),
    account: required('CLOUDFLARE_ACCOUNT_ID', "it's on the dashboard's home page, under Account ID"),
  }
}

function readDeploySettings(): { login: Login; emails: string[]; serviceToken?: ServiceToken } {
  const login = readLogin()
  const emails = required('ACCESS_EMAIL', 'the email(s) that may sign in to the studio, comma-separated')
    .split(',')
    .map((email) => email.trim())
    .filter(Boolean)
  const id = process.env.CF_ACCESS_CLIENT_ID?.trim()
  const secret = process.env.CF_ACCESS_CLIENT_SECRET?.trim()
  if (Boolean(id) !== Boolean(secret)) stop('Set both CF_ACCESS_CLIENT_ID and CF_ACCESS_CLIENT_SECRET, for a service token, or neither.')
  return { login, emails, serviceToken: id && secret ? { id, secret } : undefined }
}

/** With a service token set, the deploy also publishes a file with it and reads it back. */
export async function deployStudio(which: { branch?: string }): Promise<void> {
  const studio = whichStudio(which)
  const { login, emails, serviceToken } = readDeploySettings()
  const call = cloudflareApi(login)
  let address: string | undefined = ''

  try {
    step('Checking Zero Trust')
    const teamDomain = await zeroTrustTeam(call)

    step(`R2 bucket "${studio.bucket}"`)
    await ensureBucket(call, studio.bucket)

    step(`Pages project "${studio.project}"`)
    const liveAddress = await ensureProject(call, studio.project)

    step(`Locking ${lockedHost(studio, liveAddress)} with Cloudflare Access, before anything is deployed to it`)
    const serviceTokenAccessId = serviceToken && (await serviceTokenId(call, serviceToken.id))
    const host = lockedHost(studio, liveAddress)
    const audience = await lockStudio(call, { host, lockName: studio.lockName, emails, serviceToken: serviceTokenAccessId })

    step(`Its ${studio.environment} settings: the bucket, and what the server checks Access's token against`)
    await configureProject(call, studio.project, studio.environment, projectSettings(studio, { teamDomain, audience }))

    step(`Building, and deploying as ${studio.isLive ? 'the live studio' : `${studio.branch}'s preview`}`)
    // The Function bundles @curlytail/server from its build, so that's built first.
    execFileSync('vp', ['run', '@curlytail/server#build'], { cwd: STUDIO_FOLDER_ON_DISK, stdio: 'inherit' })
    execFileSync('vp', ['build'], { cwd: STUDIO_FOLDER_ON_DISK, stdio: 'inherit', env: { ...process.env, ...studioBuildEnv() } })
    deployToPages(login, { folder: STUDIO_FOLDER_ON_DISK, output: studio.output, project: studio.project, branch: studio.branch })
    address = await addressOf(call, studio.project, studio.branch, liveAddress)
    if (!address) stop(`Pages has no address for ${studio.branch}'s preview yet: open the project in the dashboard.`)
    await untilItsUp(address)

    step('Checking the lock, signed out')
    await checkLocked(address, studio.lockName)
    if (serviceToken) {
      step('Checking the service token, and publishing with it, from outside')
      await checkServiceToken(address, studio.lockName, serviceToken)
      await checkPublishing(address, serviceToken)
    } else console.log('\n  No service token set, so publishing is checked by you: sign in and press Publish a sample.')
  } catch (error) {
    stop((error as Error).message)
  }

  done(`Deployed: ${address} (sign in with ${emails.join(', ')})`)
}

/** The previews' shared lock stays, and so does what they published, for a person to delete. Never the live studio. */
export async function pruneStudio(which: { branch?: string }): Promise<void> {
  const studio = whichStudio(which)
  if (studio.isLive) stop('That is the live studio: prune only takes down a preview, named by --branch.')
  const call = cloudflareApi(readLogin())

  try {
    step(`${studio.branch}'s previews of the studio`)
    const deleted = await deletePreviews(call, studio.project, studio.branch)
    done(`Deleted ${deleted} preview(s) of ${studio.branch}.`)
  } catch (error) {
    stop((error as Error).message)
  }
  console.log(`  What they published is still in the "${studio.bucket}" bucket, under studios/: delete that folder in the`)
  console.log(`  dashboard (R2 → ${studio.bucket}) when it can go.`)
}
