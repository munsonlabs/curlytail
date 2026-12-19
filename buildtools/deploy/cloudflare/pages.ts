// Cloudflare Pages, for the studio and the static sites alike.
import { execFileSync } from 'node:child_process'
import type { Call, Login } from './client.ts'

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
async function previewsOrNone(call: Call, project: string, branch: string): Promise<Deployment[]> {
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
