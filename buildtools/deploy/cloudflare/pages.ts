// Cloudflare Pages, for the studio and the static sites alike; and the static sites' deploy and prune.
import { execFileSync } from 'node:child_process'
import { cross, done, required, step, stop, tick } from '../../script.ts'
import { type ChosenSite, buildSite, chosenSites } from '../sites.ts'
import { type Call, type Login, cloudflareApi } from './api.ts'
import { API } from './which.ts'
import { workerAddress } from './workers.ts'

export interface Deployment {
  id: string
  url: string
  aliases?: string[]
  deployment_trigger?: { metadata?: { branch?: string } }
}

/** Made with `main` as its live branch when it's missing; answers `<name>.pages.dev`. */
export async function ensureProject(call: Call, name: string): Promise<string> {
  const found = await call('GET', `/pages/projects/${name}`).catch(() => undefined)
  if (found) {
    console.log(`  there already: ${found.subdomain}`)
    return found.subdomain
  }
  const made = await call('POST', '/pages/projects', { name, production_branch: 'main' })
  console.log(`  made: ${made.subdomain}`)
  return made.subdomain
}

/** Newest first, every page read before anything is deleted, as deleting shifts the pages. */
export async function previewsOf(call: Call, project: string, branch: string): Promise<Deployment[]> {
  const found: Deployment[] = []
  for (let page = 1; ; page++) {
    const deployments: Deployment[] = await call('GET', `/pages/projects/${project}/deployments?env=preview&page=${page}&per_page=25`)
    found.push(...deployments.filter((deployment) => deployment.deployment_trigger?.metadata?.branch === branch))
    if (deployments.length < 25) return found
  }
}

/** The live address for `main`, else the branch's newest deployment's alias. */
export async function addressOf(call: Call, project: string, branch: string, liveAddress: string): Promise<string | undefined> {
  if (branch === 'main') return `https://${liveAddress}`
  const [newest] = await previewsOf(call, project, branch)
  return newest?.aliases?.[0] ?? newest?.url
}

/** The environment's next deployment takes these up. A variable set to null is removed. */
export async function configureProject(call: Call, project: string, environment: 'production' | 'preview', settings: object): Promise<void> {
  await call('PATCH', `/pages/projects/${project}`, { deployment_configs: { [environment]: settings } })
}

/** Run in `folder`, so Pages finds a `functions/` folder beside the build when there is one. */
export function deployToPages(
  login: Login,
  { folder, output, project, branch }: { folder: string; output: string; project: string; branch: string },
): void {
  // wrangler itself, not through `vp run … --`, which hands it the `--` and so drops its flags.
  execFileSync('npx', ['wrangler', 'pages', 'deploy', output, `--project-name=${project}`, `--branch=${branch}`, '--commit-dirty=true'], {
    cwd: folder,
    stdio: 'inherit',
    env: { ...process.env, CLOUDFLARE_API_TOKEN: login.token, CLOUDFLARE_ACCOUNT_ID: login.account },
  })
}

/** As `previewsOf`, and none for a project never deployed. */
export async function previewsOrNone(call: Call, project: string, branch: string): Promise<Deployment[]> {
  return previewsOf(call, project, branch).catch((error: Error) => {
    if (/not found|8000007/i.test(error.message)) return []
    throw error
  })
}

/** Answers how many. */
export async function deletePreviews(call: Call, project: string, branch: string): Promise<number> {
  const previews = await previewsOrNone(call, project, branch)
  // force: the branch's newest deployment holds its alias, which Cloudflare otherwise refuses to delete.
  for (const preview of previews) {
    await call('DELETE', `/pages/projects/${project}/deployments/${preview.id}?force=true`)
    console.log(`  deleted ${preview.url}`)
  }
  return previews.length
}

async function checkAnswers(name: string, address: string | undefined): Promise<void> {
  const answer = address ? await fetch(address).catch(() => undefined) : undefined
  console.log(`  ${address}: ${answer?.ok ? `answers ${tick()}` : `answered ${answer?.status ?? 'nothing'} ${cross()}`}`)
  if (!answer?.ok) stop(`${name} doesn't answer at ${address}: open it in a browser, as a new address can take a minute.`)
}

async function checkSite(site: ChosenSite, address: string | undefined): Promise<void> {
  await checkAnswers(site.name, address)
  for (const path of site.checks ?? []) await checkAnswers(site.name, `${address?.replace(/\/$/, '')}/${path}`)
}

function readLogin(hint: string): Login {
  return {
    token: required('CLOUDFLARE_API_TOKEN', hint),
    account: required('CLOUDFLARE_ACCOUNT_ID', "it's on the dashboard's home page, under Account ID"),
  }
}

async function deploySite(call: Call, login: Login, site: ChosenSite, branch: string): Promise<string | undefined> {
  step(`${site.name}: Pages project "${site.project}"`)
  const liveAddress = await ensureProject(call, site.project)

  step(`${site.name}: building`)
  buildSite(site, await workerAddress(call, API.worker))

  step(`${site.name}: deploying as ${branch === 'main' ? 'the live site' : `${branch}'s preview`}`)
  deployToPages(login, { folder: site.folder, output: site.output, project: site.project, branch })

  const address = await addressOf(call, site.project, branch, liveAddress)
  await checkSite(site, address)
  return address
}

export async function deploySites({ site, branch }: { site?: string; branch: string }): Promise<void> {
  const sites = chosenSites(site)
  const login = readLogin('make one in the dashboard (My Profile → API Tokens) with Cloudflare Pages · Edit')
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
  if (branch === 'main') stop("main holds the live sites: prune only deletes another branch's previews.")
  const call = cloudflareApi(readLogin('the one the deploy uses'))

  try {
    for (const each of sites) console.log(`${each.name}: ${await deletePreviews(call, each.project, branch)} preview(s) of ${branch} deleted`)
  } catch (error) {
    stop((error as Error).message)
  }
}
