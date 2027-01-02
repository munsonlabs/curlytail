// The static sites on Pages: each built, deployed and checked from outside, and a branch's previews pruned.
import { done, step, stop } from '../../script.ts'
import { type ChosenSite, buildSite, chosenSites } from '../sites.ts'
import { untilThePageAnswers } from './checks.ts'
import { type Call, type Login, PERMISSION, cloudflareApi, readLogin } from './client.ts'
import { addressOf, deletePreviews, deployToPages, ensureProject } from './pages.ts'
import { sitesApi } from './which.ts'

// A branch's first preview takes a minute to reach the edge, so each address is tried for two minutes.
async function checkAnswers(name: string, address: string | undefined): Promise<void> {
  if (!address) stop(`${name} has no address to check: Pages named none for it.`)
  await untilThePageAnswers(address)
}

async function checkSite(site: ChosenSite, address: string | undefined): Promise<void> {
  await checkAnswers(site.name, address)
  for (const path of site.checks ?? []) await checkAnswers(site.name, `${address?.replace(/\/$/, '')}/${path}`)
}

async function deploySite(call: Call, login: Login, site: ChosenSite, branch: string): Promise<string | undefined> {
  step(`${site.name}: Pages project "${site.project}"`)
  const liveAddress = await ensureProject(call, site.project)

  step(`${site.name}: building`)
  await buildSite(site, async () => sitesApi({ branch }))

  step(`${site.name}: deploying as ${branch === 'main' ? 'the live site' : `${branch}'s preview`}`)
  deployToPages(login, { folder: site.folder, output: site.output, project: site.project, branch })

  const address = await addressOf(call, site.project, branch, liveAddress)
  await checkSite(site, address)
  return address
}

export async function deploySites({ site, branch }: { site?: string; branch: string }): Promise<void> {
  const sites = chosenSites(site)
  const login = readLogin([PERMISSION.pages])
  const call = cloudflareApi(login)
  try {
    const deployed: string[] = []
    for (const each of sites) deployed.push(`${each.name}: ${await deploySite(call, login, each, branch)}`)
    done(`Deployed:\n  ${deployed.join('\n  ')}`)
  } catch (error) {
    stop((error as Error).message)
  }
}

/** Only previews are listed, so a live site is never touched. */
export async function pruneSites({ site, branch }: { site?: string; branch?: string }): Promise<void> {
  const sites = chosenSites(site)
  if (!branch) stop('Name the branch whose previews to delete: --branch feat/dark-mode, exactly as named.')
  const call = cloudflareApi(readLogin([PERMISSION.pages]))

  try {
    for (const each of sites) console.log(`${each.name}: ${await deletePreviews(call, each.project, branch)} preview(s) of ${branch} deleted`)
  } catch (error) {
    stop((error as Error).message)
  }
}
