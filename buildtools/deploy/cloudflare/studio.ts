// The studio on Pages, as the sites are: plain static files, signing its editors in and calling its API (apps/api).
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { done, step, stop } from '../../script.ts'
import { PERMISSION, cloudflareApi, readLogin } from './client.ts'
import { untilThePageAnswers } from './checks.ts'
import { addressOf, deletePreviews, deployToPages, ensureProject } from './pages.ts'
import { studioJsonFrom, writeStudioJson } from './studioJson.ts'
import { API, STUDIO_FOLDER_ON_DISK, studioBuildEnv, studioPackagesBuild, whichApi, whichStudio } from './which.ts'
import { liveApiAddress, workerAddress } from './workers.ts'

/**
 * Its `studio.json` made from the API's sign-in settings, naming the live API, or for a preview the branch's own,
 * which `vp run deploy api --branch` deploys.
 */
export async function deployStudio(which: { branch?: string }): Promise<void> {
  const studio = whichStudio(which)
  const login = readLogin([PERMISSION.pages, PERMISSION.workersRead])
  const call = cloudflareApi(login)
  let address: string | undefined = ''

  try {
    step('Its studio.json, from its API')
    const apiAddress = studio.isLive ? await liveApiAddress(call, API.worker) : await workerAddress(call, whichApi(which).worker)
    const file = studioJsonFrom(apiAddress, process.env)
    if (typeof file === 'string') stop(file)
    console.log(`  its API: ${apiAddress}`)

    step(`Pages project "${studio.project}"`)
    const liveAddress = await ensureProject(call, studio.project)

    step(`Building, and deploying as ${studio.isLive ? 'the live studio' : `${studio.branch}'s preview`}`)
    execFileSync('vp', studioPackagesBuild(), { cwd: STUDIO_FOLDER_ON_DISK, stdio: 'inherit' })
    execFileSync('vp', ['build'], { cwd: STUDIO_FOLDER_ON_DISK, stdio: 'inherit', env: { ...process.env, ...studioBuildEnv() } })
    writeStudioJson(file, join(STUDIO_FOLDER_ON_DISK, studio.output))
    deployToPages(login, { folder: STUDIO_FOLDER_ON_DISK, output: studio.output, project: studio.project, branch: studio.branch })
    address = await addressOf(call, studio.project, studio.branch, liveAddress)
    if (!address) stop(`Pages has no address for ${studio.branch}'s preview yet: open the project in the dashboard.`)
    await untilThePageAnswers(address)
  } catch (error) {
    stop((error as Error).message)
  }

  done(`Deployed: ${address}`)
}

// Its previews only: what they published is its API's, which `prune api` deletes.
export async function pruneStudio(which: { branch?: string }): Promise<void> {
  const studio = whichStudio(which)
  if (studio.isLive) stop('That is the live studio: prune only takes down a preview, named by --branch.')
  const call = cloudflareApi(readLogin([PERMISSION.pages]))

  try {
    step(`${studio.branch}'s previews of the studio`)
    const previews = await deletePreviews(call, studio.project, studio.branch)
    done(`Deleted ${previews} preview(s) of ${studio.branch}.`)
  } catch (error) {
    stop((error as Error).message)
  }
}
