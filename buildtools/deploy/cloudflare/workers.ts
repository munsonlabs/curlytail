// Cloudflare Workers, for the API: deploying it with wrangler, its secrets, and deleting a branch's.
import { execFileSync } from 'node:child_process'
import type { Call, Login } from './client.ts'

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
