// The API on Workers, a Worker of its own over R2, letting in only its provider's tokens; a branch's beside the live one.
import { execFileSync } from 'node:child_process'
import { done, required, step, stop } from '../../script.ts'
import { type Login, cloudflareApi, ensureBucket } from './api.ts'
import { checkLocked, checkPublishing, checkSignedIn, untilItsUp } from './checks.ts'
import { ensureProject } from './pages.ts'
import { deletePreviewFolder, keptUnder } from './r2.ts'
import { API_FOLDER_ON_DISK, STUDIO, apiVars, studioAddressOf, whichApi } from './which.ts'
import { deleteWorker, deployWorker, liveApiAddress, workerAddress } from './workers.ts'

export function readLogin(): Login {
  return {
    token: required('CLOUDFLARE_API_TOKEN', 'make one in the dashboard (My Profile → API Tokens), with the permissions apps/api/README.md lists'),
    account: required('CLOUDFLARE_ACCOUNT_ID', "it's on the dashboard's home page, under Account ID"),
  }
}

// What a script sends, read from the environment by the sdk as its build has it: built by then, as the deploy builds
// every package before it checks. The deploy's own client comes in from the provider the API trusts.
async function scriptHeaders(): Promise<Record<string, string>> {
  const login = '@curlytail/sdk/login'
  const { serverHeaders } = (await import(login)) as { serverHeaders: (env: Record<string, string | undefined>) => Promise<Record<string, string>> }
  const { OIDC_ISSUER, OIDC_AUDIENCE, CURLYTAIL_CLIENT_ID } = process.env
  const sameProvider = CURLYTAIL_CLIENT_ID ? { CURLYTAIL_OIDC_ISSUER: OIDC_ISSUER, CURLYTAIL_OIDC_AUDIENCE: OIDC_AUDIENCE } : {}
  return serverHeaders({ ...sameProvider, ...process.env })
}

/** With the deploy's own client of the provider set, it also publishes a file signed in as it and reads it back. */
export async function deployApi(which: { branch?: string }): Promise<void> {
  const api = whichApi(which)
  const login = readLogin()
  const call = cloudflareApi(login)
  let address = ''
  if (!process.env.OIDC_ISSUER?.trim()) console.log('\n  No OIDC_ISSUER set: the API lets nobody in but to what it publishes until it is.')

  try {
    step(`R2 bucket "${api.bucket}"`)
    await ensureBucket(call, api.bucket)

    step(`The studio it answers: Pages project "${STUDIO.project}"`)
    const studioAddress = studioAddressOf(api, await ensureProject(call, STUDIO.project))
    console.log(`  ${studioAddress}`)

    step(`Building, and deploying the Worker "${api.worker}" as ${api.isLive ? 'the live API' : `${api.branch}'s preview`}`)
    // The Worker bundles its modules from their builds, and what those import, so every package is built first.
    execFileSync('vp', ['run', '-r', '--cache', 'build'], { cwd: API_FOLDER_ON_DISK, stdio: 'inherit' })
    deployWorker(login, { folder: API_FOLDER_ON_DISK, worker: api.worker, preview: !api.isLive, vars: apiVars(api, studioAddress) })
    address = api.isLive ? await liveApiAddress(call, api.worker) : await workerAddress(call, api.worker)
    await untilItsUp(address)

    step('Checking the lock, signed out')
    await checkLocked(address)
    const headers = await scriptHeaders()
    if (Object.keys(headers).length) {
      step('Checking a script gets in, and publishing as one, from outside')
      await checkSignedIn(address, headers)
      await checkPublishing(address, headers)
    } else console.log('\n  No client of the provider set for the deploy, so publishing is checked by you: sign in and press Publish a sample.')
  } catch (error) {
    stop((error as Error).message)
  }

  done(`Deployed: ${address}`)
}

// What it published first, then the Worker: never the live one, and only ever the previews bucket.
export async function pruneApi(which: { branch?: string }): Promise<void> {
  const api = whichApi(which)
  if (api.isLive) stop('That is the live API: prune only takes down a preview, named by --branch.')
  const call = cloudflareApi(readLogin())

  try {
    step(`What ${api.branch}'s API published, in the "${STUDIO.previewBucket}" bucket`)
    const published = await deletePreviewFolder(call, api.folder)
    console.log(`  ${keptUnder(api.folder)}: ${published} deleted`)

    step(`${api.branch}'s API, the Worker "${api.worker}"`)
    const deleted = await deleteWorker(call, api.worker)
    done(`Deleted ${published} published file(s) and ${deleted ? 'the Worker' : 'no Worker (there was none)'} of ${api.branch}.`)
  } catch (error) {
    stop((error as Error).message)
  }
}
