// Cloudflare Workers, for the API: its address, deploying it with wrangler, its secrets, and deleting a branch's.
import { execFileSync } from 'node:child_process'
import type { Call, Login } from './client.ts'
import { API, whichApi } from './which.ts'

/** `https://<worker>.<the account's subdomain>.workers.dev`, known before it's deployed. */
export async function workerAddress(call: Call, worker: string): Promise<string> {
  const { subdomain } = await call('GET', '/workers/subdomain')
  return `https://${worker}.${subdomain}.workers.dev`
}

/** The live API's address: `API_ADDRESS` (a domain of its own) when it's set, else its workers.dev one. */
export async function liveApiAddress(call: Call, worker: string, env: Record<string, string | undefined> = process.env): Promise<string> {
  return env.API_ADDRESS?.trim().replace(/\/+$/, '') || workerAddress(call, worker)
}

/**
 * The API a branch's sites name: with studio previews on (`DEPLOY_PREVIEWS`), a branch's own, so its preview is the
 * studio, the API and the sites together on its own data; else, and for `main`, the live one.
 */
export async function apiForSites(call: Call, branch: string, env: Record<string, string | undefined> = process.env): Promise<string> {
  const ownApi = branch !== 'main' && env.DEPLOY_PREVIEWS?.trim() === 'true'
  return ownApi ? workerAddress(call, whichApi({ branch }).worker) : liveApiAddress(call, API.worker, env)
}

/** Run in `folder`, by its `wrangler.json`, or for a preview its `wrangler.preview.json`, on the previews bucket. */
export function deployWorker(
  login: Login,
  { folder, worker, preview, vars }: { folder: string; worker: string; preview: boolean; vars: Record<string, string> },
): void {
  const settings = Object.entries(vars).flatMap(([name, value]) => ['--var', `${name}:${value}`])
  execFileSync('npx', ['wrangler', 'deploy', `--config=${preview ? 'wrangler.preview.json' : 'wrangler.json'}`, `--name=${worker}`, ...settings], {
    cwd: folder,
    stdio: 'inherit',
    env: { ...process.env, CLOUDFLARE_API_TOKEN: login.token, CLOUDFLARE_ACCOUNT_ID: login.account },
  })
}

/** A secret of the Worker's, sent to wrangler on its input: never a flag, a file or a line of the log. */
export function putSecret(
  login: Login,
  { folder, worker, preview, name, value }: { folder: string; worker: string; preview: boolean; name: string; value: string },
): void {
  execFileSync('npx', ['wrangler', 'secret', 'put', name, `--config=${preview ? 'wrangler.preview.json' : 'wrangler.json'}`, `--name=${worker}`], {
    cwd: folder,
    input: value,
    stdio: ['pipe', 'inherit', 'inherit'],
    env: { ...process.env, CLOUDFLARE_API_TOKEN: login.token, CLOUDFLARE_ACCOUNT_ID: login.account },
  })
}

/** A secret an earlier deploy put, taken away, as a Worker keeps its secrets from one deploy to the next. Answers
 * whether there was one. */
export async function deleteSecret(call: Call, worker: string, name: string): Promise<boolean> {
  const secrets: { name: string }[] = await call('GET', `/workers/scripts/${worker}/secrets`)
  if (!secrets.some((secret) => secret.name === name)) return false
  await call('DELETE', `/workers/scripts/${worker}/secrets/${name}`)
  return true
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
