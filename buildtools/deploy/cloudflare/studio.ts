// The studio on Pages, as the sites are: plain static files, signing its editors in and calling its API (apps/api).
import { execFileSync } from 'node:child_process'
import { done, step, stop } from '../../script.ts'
import { readLogin } from './apiApp.ts'
import { cloudflareApi } from './api.ts'
import { untilThePageAnswers } from './checks.ts'
import { addressOf, deletePreviews, deployToPages, ensureProject } from './pages.ts'
import { STUDIO_FOLDER_ON_DISK, studioBuildEnv, whichApi, whichStudio } from './which.ts'
import { workerAddress } from './workers.ts'

/** Built with its API's address, the branch's own for a preview: `vp run deploy api` deploys that one. */
export async function deployStudio(which: { branch?: string }): Promise<void> {
  const studio = whichStudio(which)
  const login = readLogin()
  const call = cloudflareApi(login)
  let address: string | undefined = ''

  try {
    step(`Pages project "${studio.project}"`)
    const liveAddress = await ensureProject(call, studio.project)

    step('Its API')
    const apiAddress = await workerAddress(call, whichApi(which).worker)
    console.log(`  ${apiAddress}`)

    step(`Building, and deploying as ${studio.isLive ? 'the live studio' : `${studio.branch}'s preview`}`)
    execFileSync('vp', ['run', '-r', '--cache', 'build'], { cwd: STUDIO_FOLDER_ON_DISK, stdio: 'inherit' })
    execFileSync('vp', ['build'], { cwd: STUDIO_FOLDER_ON_DISK, stdio: 'inherit', env: { ...process.env, ...studioBuildEnv(apiAddress) } })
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
