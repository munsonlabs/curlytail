// The studio on Pages, as the sites are: plain static files, signing its editors in and calling its API (apps/api).
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { done, step, stop } from '../../script.ts'
import { PERMISSION, cloudflareApi, readLogin } from './client.ts'
import { untilThePageAnswers } from './checks.ts'
import { studioJsonFrom, writeStudioJson } from '../studioJson.ts'
import { deletePreviews, deployToPages, ensureProject } from './pages.ts'
import { STUDIO_FOLDER_ON_DISK, deployAddresses, studioBuildEnv, studioPackagesBuild, whichStudio } from './which.ts'

/** Its `studio.json` names the live API, or for a preview the branch's own, and signs in as the API does. */
export async function deployStudio(which: { branch?: string }): Promise<void> {
  const studio = whichStudio(which)
  const login = readLogin([PERMISSION.pages])
  const addresses = deployAddresses(which)
  const file = studioJsonFrom(addresses.api)
  if (typeof file === 'string') stop(file)
  const call = cloudflareApi(login)

  try {
    step(`Pages project "${studio.project}"`)
    await ensureProject(call, studio.project)

    step(`Building, and deploying as ${studio.isLive ? 'the live studio' : `${studio.branch}'s preview`}, calling ${addresses.api}`)
    execFileSync('vp', studioPackagesBuild(), { cwd: STUDIO_FOLDER_ON_DISK, stdio: 'inherit' })
    execFileSync('vp', ['build'], { cwd: STUDIO_FOLDER_ON_DISK, stdio: 'inherit', env: { ...process.env, ...studioBuildEnv(addresses) } })
    writeStudioJson(file, join(STUDIO_FOLDER_ON_DISK, studio.output))
    deployToPages(login, { folder: STUDIO_FOLDER_ON_DISK, output: studio.output, project: studio.project, branch: studio.branch })
    await untilThePageAnswers(addresses.studio)
  } catch (error) {
    stop((error as Error).message)
  }

  done(`Deployed: ${addresses.studio}`)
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
