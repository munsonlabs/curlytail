// Cloudflare Workers, for the API: its address, deploying it with wrangler, and deleting a branch's.
import { execFileSync } from 'node:child_process'
import type { Call, Login } from './api.ts'

/** `https://<worker>.<the account's subdomain>.workers.dev`, known before it's deployed. */
export async function workerAddress(call: Call, worker: string): Promise<string> {
  const { subdomain } = await call('GET', '/workers/subdomain')
  return `https://${worker}.${subdomain}.workers.dev`
}

/** Run in `folder`, by its `wrangler.jsonc`; `preview` its preview environment, on the previews bucket. */
export function deployWorker(
  login: Login,
  { folder, worker, preview, vars }: { folder: string; worker: string; preview: boolean; vars: Record<string, string> },
): void {
  const settings = Object.entries(vars).flatMap(([name, value]) => ['--var', `${name}:${value}`])
  execFileSync('npx', ['wrangler', 'deploy', `--name=${worker}`, ...(preview ? ['--env=preview'] : []), ...settings], {
    cwd: folder,
    stdio: 'inherit',
    env: { ...process.env, CLOUDFLARE_API_TOKEN: login.token, CLOUDFLARE_ACCOUNT_ID: login.account },
  })
}

/** Answers whether there was one to delete. */
export async function deleteWorker(call: Call, worker: string): Promise<boolean> {
  try {
    await call('DELETE', `/workers/scripts/${worker}?force=true`)
    return true
  } catch (error) {
    if (/does not exist|not found/i.test((error as Error).message)) return false
    throw error
  }
}
