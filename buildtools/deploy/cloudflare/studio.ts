// The studio on Pages, as the sites are: plain static files, signing its editors in and calling its API (apps/api).
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { done, step, stop } from '../../script.ts'
import { readLogin } from './apiApp.ts'
import { cloudflareApi } from './api.ts'
import { untilThePageAnswers } from './checks.ts'
import { addressOf, deletePreviews, deployToPages, ensureProject } from './pages.ts'
import { readStudioJson, studioJsonProblems, writeStudioJson } from './studioJson.ts'
import { API, STUDIO_FOLDER_ON_DISK, studioBuildEnv, whichApi, whichStudio } from './which.ts'
import { liveApiAddress, workerAddress } from './workers.ts'

/**
 * Its `studio.json` the committed one, checked against the API's settings first; a preview's naming the branch's own
 * API, which `vp run deploy api --branch` deploys.
 */
export async function deployStudio(which: { branch?: string }): Promise<void> {
  const studio = whichStudio(which)
  const login = readLogin()
  const call = cloudflareApi(login)
  let address: string | undefined = ''
  const file = readStudioJson()
  if (typeof file === 'string') stop(file)

  try {
    step('Its studio.json, against its API')
    const liveApi = await liveApiAddress(call, API.worker)
    const apiAddress = studio.isLive ? liveApi : await workerAddress(call, whichApi(which).worker)
    const problems = studioJsonProblems(file, { liveApi, isLive: studio.isLive, env: process.env })
    if (problems.length) stop(problems.join('\n'))
    console.log(`  its API: ${apiAddress}`)

    step(`Pages project "${studio.project}"`)
    const liveAddress = await ensureProject(call, studio.project)

    step(`Building, and deploying as ${studio.isLive ? 'the live studio' : `${studio.branch}'s preview`}`)
    execFileSync('vp', ['run', '-r', '--cache', 'build'], { cwd: STUDIO_FOLDER_ON_DISK, stdio: 'inherit' })
    execFileSync('vp', ['build'], { cwd: STUDIO_FOLDER_ON_DISK, stdio: 'inherit', env: { ...process.env, ...studioBuildEnv() } })
    writeStudioJson(file, join(STUDIO_FOLDER_ON_DISK, studio.output), apiAddress)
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
  const call = cloudflareApi(readLogin())

  try {
    step(`${studio.branch}'s previews of the studio`)
    const previews = await deletePreviews(call, studio.project, studio.branch)
    done(`Deleted ${previews} preview(s) of ${studio.branch}.`)
  } catch (error) {
    stop((error as Error).message)
  }
}
