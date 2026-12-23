// The API on Workers, a Worker of its own over R2, letting in only its provider's tokens; a branch's beside the live one.
import { execFileSync } from 'node:child_process'
import { done, step, stop, tick } from '../../script.ts'
import { PERMISSION, cloudflareApi, ensureBucket, readLogin } from './client.ts'
import { checkLocked, checkPublishing, checkSignedIn, untilItsUp } from './checks.ts'
import { ensureProject } from './pages.ts'
import { deletePreviewFolder, keptUnder } from './r2.ts'
import { API_FOLDER_ON_DISK, STUDIO, apiVars, studioAddressOf, studioPackagesBuild, whichApi } from './which.ts'
import { deleteSecret, deleteWorker, deployWorker, liveApiAddress, putSecret, workerAddress } from './workers.ts'

// What a script sends, read from the environment by the sdk as its build has it: built by then, as the deploy builds
// the studio and its peers before it checks. The deploy's own client comes in from the provider the API trusts.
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
  const login = readLogin([PERMISSION.r2, PERMISSION.pages, PERMISSION.workers])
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
    // The Worker bundles @curlytail/studio's build, and what it imports, so they're built first.
    // Without the AI's key, which only the Worker's secret needs: no package's build can read it.
    const { ANTHROPIC_API_KEY: _key, ...withoutKey } = process.env
    execFileSync('vp', studioPackagesBuild(), { cwd: API_FOLDER_ON_DISK, stdio: 'inherit', env: withoutKey })
    const deployed = { folder: API_FOLDER_ON_DISK, worker: api.worker, preview: !api.isLive }
    deployWorker(login, { ...deployed, vars: apiVars(api, studioAddress) })
    const aiKey = process.env.ANTHROPIC_API_KEY?.trim()
    if (aiKey) {
      step('The key the API asks the Claude API with, as a secret of the Worker')
      putSecret(login, { ...deployed, name: 'ANTHROPIC_API_KEY', value: aiKey })
    } else {
      step('No ANTHROPIC_API_KEY set: the API answers no AI itself, so any key it kept is taken away')
      console.log(`  ${(await deleteSecret(call, api.worker, 'ANTHROPIC_API_KEY')) ? 'taken away' : 'there was none'} ${tick()}`)
    }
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
  const call = cloudflareApi(readLogin([PERMISSION.r2, PERMISSION.workers]))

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
